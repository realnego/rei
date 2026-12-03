/**
 * Motor social central: registro único de pessoas com id persistente, personalidade unificada que
 * evolui com a vida, memórias por categoria (que esmaecem e são compactadas), laços entre quaisquer
 * duas pessoas (não só com o jogador), parentesco e árvore genealógica, e a vida que acontece entre
 * NPCs sem depender de IA. Regras em data/gente.json. Puro: sorteio injetado.
 * Design: prompt "Sistema Social, Família, Personalidade e Gerações 2.0", partes 1, 2, 3, 5, 13 e 28.
 */
import D from '../../data/gente.json';

type Rnd = () => number;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
export const GD = D;

/** Personalidade unificada. */
export interface Psique {
  b: Record<'O' | 'C' | 'E' | 'A' | 'N', number>;
  ie: number; maturidade: number; empatia: number; impulsividade: number; orgulho: number; ambicao: number; paciencia: number;
  apego: string; conflito: string; comunicacao: string; humor: string; amor: string;
  valores: string[]; insegurancas: string[]; medos: string[]; sonhos: string[]; traumas: { t: string; m: number }[]; limites: string[];
  preferencias: string[]; habitos: string[]; crencas: string[]; arquetipos: string[];
}
/** Uma lembrança. */
export interface Memoria { m: number; t: string; cat: string; int: number; imp: number; com?: string[] }
/** Uma pessoa do mundo social. */
export interface Pessoa {
  id: string; n: string; sn: string; g: 'm' | 'f'; nasc: number; morte?: number; causa?: string;
  pai?: string; mae?: string; conj?: string; uniao?: { tipo: 'namoro' | 'uniao' | 'casamento'; desde: number };
  exs: { id: string; de: number; ate: number }[]; filhos: string[];
  prof?: string; esc?: string; cidade: string; bairro?: number; mora?: 'pais' | 'propria' | 'aluguel'; status: 'vivo' | 'morto' | 'preso' | 'sumido';
  psy: Psique; mem: Memoria[]; resumo?: Record<string, number>; det: 0 | 1; grana: number; saude: number;
  protag?: { ger: number; de: number; ate?: number }; papel?: string; face?: string; notas?: string[];
}
/** Laço entre duas pessoas (independe do jogador). */
export interface Laco { amiz: number; conf: number; intim: number; ress: number; resp: number; afin: number; tipo?: string; ult: number; desde: number }
/** Uma linha da crônica da família. */
export interface Cronica { m: number; t: string; tipo: string; ger: number; ids?: string[]; d?: string; emo?: number; k?: string }
/** O mundo social. */
export interface Gente { v: number; seq: number; p: Record<string, Pessoa>; l: Record<string, Laco>; eu: string; ger: number; cronica: Cronica[]; usos: Record<string, number[]>; sn0?: string }

export const novaGente = (): Gente => ({ v: 1, seq: 1, p: {}, l: {}, eu: '', ger: 1, cronica: [], usos: {} });
export const idade = (p: Pessoa, mes: number) => Math.floor(((p.morte ?? mes) - p.nasc) / 12);
export const vivo = (p?: Pessoa) => !!p && p.status !== 'morto';
const parK = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Gera uma personalidade. As dicas (arquétipos antigos, traços) puxam os números; a semente é o id, não o nome. */
export function personalidade(rnd: Rnd, dicas: string[] = []): Psique {
  const sc = () => Math.round(15 + rnd() * 70);
  const b = { O: sc(), C: sc(), E: sc(), A: sc(), N: sc() };
  const q: Psique = {
    b, ie: sc(), maturidade: sc(), empatia: sc(), impulsividade: sc(), orgulho: sc(), ambicao: sc(), paciencia: sc(),
    apego: '', conflito: '', comunicacao: pick(D.comunicacao, rnd), humor: pick(D.humor, rnd), amor: pick(D.amor, rnd),
    valores: [], insegurancas: [pick(D.insegurancas, rnd)], medos: [pick(D.medos, rnd)], sonhos: [pick(D.sonhos, rnd)], traumas: [], limites: [pick(D.limites, rnd), pick(D.limites, rnd)].filter((v, i, a) => a.indexOf(v) === i),
    preferencias: [pick(D.preferencias, rnd), pick(D.preferencias, rnd)].filter((v, i, a) => a.indexOf(v) === i), habitos: [pick(D.habitos, rnd)], crencas: [pick(D.crencas, rnd)], arquetipos: [],
  };
  const vs = new Set<string>([pick(D.valores, rnd), pick(D.valores, rnd)]);
  const A = D.arquetipos as Record<string, Record<string, number | string>>;
  for (const d of dicas) {
    const k = Object.keys(A).find(x => d && d.includes(x)); if (!k) continue; q.arquetipos.push(k);
    for (const [t, v] of Object.entries(A[k])) {
      if (t === 'valor') vs.add(v as string); else if (t === 'apego') q.apego = v as string;
      else if (t in b) b[t as keyof typeof b] = cl(b[t as keyof typeof b] + (v as number)); else if (t in q) (q as unknown as Record<string, number>)[t] = cl((q as unknown as Record<string, number>)[t] + (v as number));
    }
  }
  q.valores = [...vs].slice(0, 3);
  q.apego ||= b.N > 65 ? (rnd() < 0.6 ? 'ansioso' : 'desorganizado') : b.E < 35 && b.A < 45 ? 'evitativo' : rnd() < 0.6 ? 'seguro' : pick(['ansioso', 'evitativo'], rnd);
  q.conflito = b.A > 65 ? pick(['colabora', 'cede', 'negocia'], rnd) : b.A < 35 ? pick(['compete', 'evita'], rnd) : pick(D.conflito, rnd);
  return q;
}
/** Quanto a pessoa rejeita o crime (0 a 100), pelos valores. */
export const aversaoCrime = (q: Psique) => Math.round(q.valores.reduce((a, v) => a + ((D.aversao_crime as Record<string, number>)[v] ?? 50), 0) / Math.max(1, q.valores.length));

/** A vida muda a pessoa, devagar e nem sempre do mesmo jeito. */
export function evoluir(p: Pessoa, ev: string, mes: number, rnd: Rnd = Math.random): boolean {
  const E = (D.evolucao as unknown as Record<string, Record<string, number | string>>)[ev]; if (!E) return false;
  if (E.chance != null && rnd() > (E.chance as number)) return false;
  const q = p.psy; const f = 0.5 + rnd(); // intensidade varia de pessoa pra pessoa
  for (const [k, v] of Object.entries(E)) {
    if (k === 'chance') continue;
    if (k === 'trauma') { if (!q.traumas.some(t => t.t === v)) q.traumas.push({ t: v as string, m: mes }); if (q.traumas.length > 5) q.traumas.shift(); continue; }
    if (k === 'apego') { if (rnd() < 0.3) q.apego = v as string; continue; }
    if (k in q.b) q.b[k as keyof Psique['b']] = cl(q.b[k as keyof Psique['b']] + (v as number) * f);
    else if (k in q && typeof (q as unknown as Record<string, unknown>)[k] === 'number') (q as unknown as Record<string, number>)[k] = cl((q as unknown as Record<string, number>)[k] + (v as number) * f);
  }
  return true;
}
/** Um ano a mais: amadurece um pouco (quem é jovem muda mais). */
export function envelhecerPsique(p: Pessoa, mes: number): void {
  const a = idade(p, mes); const k = a < 30 ? 1.4 : a < 50 ? 1 : 0.5; const E = D.evolucao.idade_ano as Record<string, number>;
  for (const [t, v] of Object.entries(E)) { if (t in p.psy.b) p.psy.b[t as keyof Psique['b']] = cl(p.psy.b[t as keyof Psique['b']] + v * k); else (p.psy as unknown as Record<string, number>)[t] = cl((p.psy as unknown as Record<string, number>)[t] + v * k); }
}

/** Cria uma pessoa no registro (id novo e único). */
export function novaPessoa(G: Gente, o: Partial<Pessoa> & { n: string; g: 'm' | 'f'; nasc: number }, rnd: Rnd = Math.random, dicas: string[] = []): Pessoa {
  const id = o.id && !G.p[o.id] ? o.id : `G${G.seq++}`;
  const p: Pessoa = { sn: '', exs: [], filhos: [], cidade: 'Recife', status: 'vivo', psy: personalidade(rnd, dicas), mem: [], det: 1, grana: 0, saude: 80, ...o, id };
  G.p[id] = p; return p;
}
/** Liga pai/mãe e filho nos dois sentidos (sem duplicar). */
export function ligarFilho(G: Gente, paiOuMae: string | undefined, filho: string): void {
  const P = paiOuMae && G.p[paiOuMae], F = G.p[filho]; if (!P || !F) return;
  if (P.g === 'f') F.mae = P.id; else F.pai = P.id; if (!P.filhos.includes(filho)) P.filhos.push(filho);
}
/** União (namoro, união estável, casamento) e fim dela. */
export function unir(G: Gente, a: string, b: string, tipo: 'namoro' | 'uniao' | 'casamento', mes: number): void {
  const A = G.p[a], B = G.p[b]; if (!A || !B) return; A.conj = b; B.conj = a; A.uniao = { tipo, desde: A.uniao && A.conj === b ? A.uniao.desde : mes }; B.uniao = { tipo, desde: A.uniao.desde };
  const l = laco(G, a, b, mes); l.tipo = 'romance';
}
export function separar(G: Gente, a: string, b: string, mes: number): void {
  const A = G.p[a], B = G.p[b]; if (!A || !B) return; const de = A.uniao?.desde ?? mes;
  if (A.conj === b) { A.conj = undefined; A.uniao = undefined; } if (B.conj === a) { B.conj = undefined; B.uniao = undefined; }
  if (!A.exs.some(x => x.id === b)) A.exs.push({ id: b, de, ate: mes }); if (!B.exs.some(x => x.id === a)) B.exs.push({ id: a, de, ate: mes });
  const l = laco(G, a, b, mes); l.tipo = 'ex';
}

/** Laço entre duas pessoas (cria com afinidade pela personalidade). */
export function laco(G: Gente, a: string, b: string, mes: number): Laco {
  const k = parK(a, b); let l = G.l[k];
  if (!l) { const af = afinidade(G.p[a], G.p[b]); l = G.l[k] = { amiz: 20 + af * 0.2, conf: 30, intim: 10, ress: 0, resp: 40, afin: af, ult: mes, desde: mes }; }
  return l;
}
export const temLaco = (G: Gente, a: string, b: string) => !!G.l[parK(a, b)];
/** Quanto duas pessoas combinam: valores em comum, humor, gentileza, gosto. */
export function afinidade(a?: Pessoa, b?: Pessoa): number {
  if (!a || !b) return 50; const A = a.psy, B = b.psy;
  let v = 50 + A.valores.filter(x => B.valores.includes(x)).length * 10 + A.preferencias.filter(x => B.preferencias.includes(x)).length * 6 + (A.humor === B.humor ? 6 : 0);
  v -= Math.abs(A.b.A - B.b.A) * 0.15 + Math.abs(A.b.E - B.b.E) * 0.1 + Math.abs(A.b.O - B.b.O) * 0.1; return Math.round(cl(v));
}
/** Mexe num laço (os valores andam juntos de forma coerente). */
export function mexerLaco(G: Gente, a: string, b: string, d: Partial<Record<keyof Laco, number>>, mes: number): Laco {
  const l = laco(G, a, b, mes);
  for (const [k, v] of Object.entries(d)) if (typeof v === 'number' && k in l && k !== 'ult' && k !== 'desde') (l as unknown as Record<string, number>)[k] = cl((l as unknown as Record<string, number>)[k] + v);
  l.ult = mes; return l;
}
/** Nível de amizade (com "de longa data" pra quem é amigo há 10 anos ou mais). */
export function nivelAmizade(l: Laco, mes: number): string {
  let n = D.amizade_niveis[0][1] as string; for (const [min, nome] of D.amizade_niveis as [number, string][]) if (l.amiz >= min) n = nome;
  if (l.amiz >= 45 && mes - l.desde >= 120) n = 'Amizade de longa data'; return n;
}

/** Guarda uma lembrança (categoria, intensidade, quem estava junto). Comprime quando passa do teto. */
export function lembrar(p: Pessoa, mes: number, t: string, cat = 'cotidiana', int = 0, com: string[] = []): Memoria {
  const imp = cat === 'cotidiana' ? 20 : Math.min(100, 40 + Math.abs(int) * 0.6);
  const ja = p.mem.find(x => x.t === t && mes - x.m < 6); if (ja) { ja.imp = Math.min(100, ja.imp + 5); return ja; }
  const m: Memoria = { m: mes, t, cat, int, imp, ...(com.length ? { com } : {}) }; p.mem.unshift(m); compactar(p); return m;
}
/** Memórias esmaecem pela meia-vida da categoria; as fracas viram só um número no resumo. */
export function esmaecer(p: Pessoa, meses = 1): void {
  const MV = D.memoria.meia_vida as Record<string, number>;
  for (const x of p.mem) x.imp = x.imp * Math.pow(0.5, meses / (MV[x.cat] ?? 24));
  compactar(p);
}
export function compactar(p: Pessoa): void {
  const { teto, piso } = D.memoria; const fica: Memoria[] = []; p.resumo ||= {};
  for (const x of p.mem) { if (x.imp < piso) p.resumo[x.cat] = (p.resumo[x.cat] || 0) + 1; else fica.push(x); }
  fica.sort((a, b) => b.imp - a.imp);
  for (const x of fica.slice(teto)) p.resumo[x.cat] = (p.resumo[x.cat] || 0) + 1;
  p.mem = fica.slice(0, teto).sort((a, b) => b.m - a.m);
}
/** As lembranças que alguém tem envolvendo outra pessoa (pra conversa e perfil). */
export const memoriasCom = (p: Pessoa, outro: string) => p.mem.filter(x => x.com?.includes(outro)).sort((a, b) => b.imp - a.imp);

/** Repetir a mesma ação com a mesma pessoa rende cada vez menos (sem relação infinita). */
export function rendimento(G: Gente, chave: string, mes: number): number {
  const R = D.rendimento; const L = (G.usos[chave] || []).filter(m => mes - m < R.janela); G.usos[chave] = [...L, mes];
  if (Object.keys(G.usos).length > 600) for (const k of Object.keys(G.usos)) if (!G.usos[k].some(m => mes - m < R.janela)) delete G.usos[k];
  return R.fatores[Math.min(L.length, R.fatores.length - 1)];
}

// ---------- parentesco e árvore ----------
const pais = (G: Gente, id: string) => { const p = G.p[id]; return [p?.pai, p?.mae].filter(Boolean) as string[]; };
function ancestrais(G: Gente, id: string, max = 4): Map<string, number> { const out = new Map<string, number>(); let fila = [[id, 0] as [string, number]]; while (fila.length) { const [x, d] = fila.shift()!; if (d > 0 && !out.has(x)) out.set(x, d); if (d < max) for (const y of pais(G, x)) fila.push([y, d + 1]); } return out; }
/** Como B é parente de A, em português ("mãe", "neto", "prima", "cunhado"...). Null se não é família. */
export function parentesco(G: Gente, a: string, b: string, porCasamento = true): string | null {
  if (a === b) return 'tu'; const A = G.p[a], B = G.p[b]; if (!A || !B) return null; const f = B.g === 'f';
  const g = (m: string, fe: string) => (f ? fe : m);
  if (A.conj === b) return A.uniao?.tipo === 'casamento' ? g('marido', 'esposa') : A.uniao?.tipo === 'uniao' ? g('companheiro', 'companheira') : g('namorado', 'namorada');
  if (A.exs.some(x => x.id === b)) return g('ex', 'ex');
  const ancA = ancestrais(G, a), ancB = ancestrais(G, b);
  if (ancA.has(b)) { const d = ancA.get(b)!; return d === 1 ? g('pai', 'mãe') : d === 2 ? g('avô', 'avó') : d === 3 ? g('bisavô', 'bisavó') : g('tataravô', 'tataravó'); }
  if (ancB.has(a)) { const d = ancB.get(a)!; return d === 1 ? g('filho', 'filha') : d === 2 ? g('neto', 'neta') : d === 3 ? g('bisneto', 'bisneta') : g('tataraneto', 'tataraneta'); }
  // ancestral comum mais próximo
  let melhor: [number, number] | null = null;
  for (const [x, da] of ancA) if (ancB.has(x)) { const db = ancB.get(x)!; if (!melhor || da + db < melhor[0] + melhor[1]) melhor = [da, db]; }
  if (melhor) {
    const [da, db] = melhor;
    if (da === 1 && db === 1) return g('irmão', 'irmã');
    if (da === 2 && db === 1) return g('tio', 'tia'); if (da === 1 && db === 2) return g('sobrinho', 'sobrinha');
    if (da === 2 && db === 2) return g('primo', 'prima'); if (da === 3 && db === 1) return g('tio-avô', 'tia-avó'); if (da === 1 && db === 3) return g('sobrinho-neto', 'sobrinha-neta');
    return g('parente', 'parente');
  }
  // por casamento
  if (!porCasamento) return null;
  if (A.conj) { const r = parentesco(G, A.conj, b, false); if (r && ['pai', 'mãe'].includes(r)) return g('sogro', 'sogra'); if (r && ['irmão', 'irmã'].includes(r)) return g('cunhado', 'cunhada'); }
  if (B.conj) { const r = parentesco(G, a, B.conj, false); if (r && ['filho', 'filha'].includes(r)) return g('genro', 'nora'); if (r && ['irmão', 'irmã'].includes(r)) return g('cunhado', 'cunhada'); }
  return null;
}
/** A árvore a partir de alguém: gerações relativas (−3 bisavós … +3 bisnetos), com cônjuges e ex. */
export function arvore(G: Gente, raiz: string, prof = 3): { ger: number; ids: string[] }[] {
  const nivel = new Map<string, number>([[raiz, 0]]); const fila = [raiz];
  while (fila.length) {
    const x = fila.shift()!; const n = nivel.get(x)!; const P = G.p[x]; if (!P) continue;
    const viz: [string | undefined, number][] = [[P.pai, n - 1], [P.mae, n - 1], ...P.filhos.map(f => [f, n + 1] as [string, number]), [P.conj, n], ...P.exs.filter(e => P.filhos.some(f => G.p[f]?.pai === e.id || G.p[f]?.mae === e.id)).map(e => [e.id, n] as [string, number])];
    for (const [y, ny] of viz) if (y && G.p[y] && !nivel.has(y) && Math.abs(ny) <= prof) { nivel.set(y, ny); if (ny === n || Math.abs(ny) < prof) fila.push(y); }
  }
  // irmãos, tios e primos entram pelos pais e avós (já cobertos pelos filhos dos ancestrais)
  const por = new Map<number, string[]>(); for (const [id, n] of nivel) (por.get(n) || por.set(n, []).get(n)!).push(id);
  return [...por.entries()].sort((a, b) => a[0] - b[0]).map(([ger, ids]) => ({ ger, ids: ids.sort((a, b) => (G.p[a].nasc - G.p[b].nasc)) }));
}
/** Distância de parentesco/convívio até o protagonista (pra decidir quem é simulado em detalhe). */
export function distancia(G: Gente, de: string, max = 4): Map<string, number> {
  const d = new Map<string, number>([[de, 0]]); const fila = [de];
  while (fila.length) { const x = fila.shift()!; const n = d.get(x)!; if (n >= max) continue; const P = G.p[x]; if (!P) continue;
    for (const y of [P.pai, P.mae, P.conj, ...P.filhos, ...P.exs.map(e => e.id)]) if (y && G.p[y] && !d.has(y)) { d.set(y, n + 1); fila.push(y); } }
  return d;
}

/** Registra na crônica da família. */
export function cronica(G: Gente, mes: number, t: string, tipo: string, ids: string[] = []): void { G.cronica.push({ m: mes, t, tipo, ger: G.ger, ids }); podar(G); }
/** Teto da crônica: tira primeiro o que não é marco da vida (os marcos de todas as gerações ficam). */
function podar(G: Gente): void { if (G.cronica.length <= 400) return; let sobra = G.cronica.length - 400; G.cronica = G.cronica.filter(c => { if (sobra > 0 && c.tipo !== 'marco') { sobra--; return false; } return true; }); if (G.cronica.length > 600) G.cronica.splice(0, G.cronica.length - 600); }
/** Registra um marco da vida na crônica (com descrição, quem estava junto e importância emocional). */
export function marcoNaCronica(G: Gente, mes: number, k: string, t: string, d: string, emo: number, ids: string[] = []): void { G.cronica.push({ m: mes, t, tipo: 'marco', ger: G.ger, ids, d, emo, k }); podar(G); }
