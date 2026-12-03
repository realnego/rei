/**
 * Bairros 2.0 — a cidade viva: atributos de cada bairro que mudam com o tempo e com o que acontece,
 * memória do bairro, lojas que abrem e fecham, moradores recorrentes com opinião e memória,
 * acontecimentos coletivos, calendário pernambucano, períodos do dia e reputações separadas.
 * Regras em data/bairros_mundo.json. Puro: sorteio injetado.
 */
import D from '../../data/bairros_mundo.json';

type Rnd = () => number;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
export const BM = D;
export const ATR = ['custo', 'infra', 'comercio', 'servicos', 'noite', 'sanit', 'confianca', 'tensao'] as const;
export type Atr = (typeof ATR)[number];

/** Um morador recorrente. */
export interface Morador { id: string; n: string; arq: string; b: number; idade: number; jeito: string; opiniao: number; aprova: number; mem: { m: number; t: string }[]; vivo: boolean; mudou?: boolean; conhece?: number }
/** Uma loja do bairro. */
export interface Loja { id: string; n: string; tipo: string; dono: string; aberta: boolean; desde: number; fechou?: number }
/** O estado vivo de um bairro. */
export interface Bairro { a: Record<Atr, number>; base: Record<Atr, number>; pop: number; cultura: string; mem: { m: number; t: string }[]; lojas: Loja[]; moradores: string[]; coletivos: { id: string; ate: number }[] }
/** A cidade toda. */
export interface Cidade { v: number; bairros: Bairro[]; moradores: Record<string, Morador>; seq: number }

const JEITOS = ['conversador', 'reservado', 'fofoqueiro', 'rabugento', 'generoso', 'desconfiado', 'brincalhão', 'religioso'];
const NOMES = ['Seu Vavá', 'Dona Ceça', 'Biu', 'Dona Lourdes', 'Seu Zé', 'Toinho', 'Dona Socorro', 'Cícero', 'Dona Neide', 'Galego', 'Seu Bené', 'Dona Rita', 'Marquinhos', 'Dona Fátima', 'Seu Arlindo', 'Tânia', 'Seu Jorge', 'Dona Zefa', 'Neguinho', 'Dona Graça', 'Seu Nildo', 'Patrícia', 'Robson', 'Dona Lia', 'Seu Ivo', 'Kátia', 'Seu Mané', 'Dona Cida', 'Edinho', 'Dona Bia'];

function novoMorador(c: Cidade, b: number, rnd: Rnd, arq?: string): Morador {
  const A = arq ? D.arquetipos.find(x => x.id === arq)! : pick(D.arquetipos, rnd);
  const usados = new Set(Object.values(c.moradores).filter(m => m.vivo && !m.mudou).map(m => m.n));
  let n = pick(NOMES, rnd); for (let k = 0; k < 10 && usados.has(n); k++) n = pick(NOMES, rnd);
  const m: Morador = { id: `M${c.seq++}`, n, arq: A.id, b, idade: 22 + Math.floor(rnd() * 50), jeito: pick(JEITOS, rnd), opiniao: 50, aprova: 50, mem: [], vivo: true, conhece: 0 };
  c.moradores[m.id] = m; return m;
}
function novaLoja(c: Cidade, b: number, mes: number, rnd: Rnd): Loja {
  const [arq, tipo] = pick(D.lojas.tipos, rnd) as [string, string]; const dono = novoMorador(c, b, rnd, arq);
  // "do Seu Biu" / "da Dona Ceça": o modelo segue o tratamento do dono (sem "Seu" pra mulher)
  const trat = /^Dona /.test(dono.n) ? 'da Dona' : /^Seu /.test(dono.n) ? 'do Seu' : null;
  let mod = pick(D.lojas.nomes, rnd); if (/(do Seu|da Dona) \{n\}/.test(mod)) mod = trat ? `${trat} {n}` : '{n}';
  const nome = mod.replace('{n}', dono.n.replace(/^(Seu|Dona) /, ''));
  const loja: Loja = { id: `J${c.seq++}`, n: `${tipo} ${nome}`, tipo: arq, dono: dono.id, aberta: true, desde: mes };
  c.bairros[b].moradores.push(dono.id); return loja;
}

/** Monta a cidade (save novo ou antigo): atributos dos bairros, lojas e moradores. */
export function criarCidade(mes: number, rnd: Rnd = Math.random): Cidade {
  const c: Cidade = { v: 1, bairros: [], moradores: {}, seq: 1 };
  D.bairros.forEach((B, i) => {
    const a = {} as Record<Atr, number>; for (const k of ATR) a[k] = (B as Record<string, number | string>)[k] as number;
    c.bairros.push({ a: { ...a }, base: { ...a }, pop: B.pop, cultura: B.cultura, mem: [], lojas: [], moradores: [], coletivos: [] });
    const nL = D.lojas.por_bairro[0] + Math.floor(rnd() * (D.lojas.por_bairro[1] - D.lojas.por_bairro[0] + 1));
    for (let k = 0; k < nL; k++) { const l = novaLoja(c, i, mes - 12 * (1 + Math.floor(rnd() * 20)), rnd); c.bairros[i].lojas.push(l); }
    for (let k = 0; k < D.moradores_por_bairro; k++) c.bairros[i].moradores.push(novoMorador(c, i, rnd).id);
  });
  return c;
}
/** Save antigo com menos bairros que os dados: cria os que faltam. */
export function completarCidade(c: Cidade, mes: number, rnd: Rnd = Math.random): void {
  const nova = criarCidade(mes, rnd);
  for (let i = c.bairros.length; i < nova.bairros.length; i++) {
    const b = nova.bairros[i]; const novoId: Record<string, string> = {};
    for (const id of new Set([...b.moradores, ...b.lojas.map(l => l.dono)])) { const m = nova.moradores[id]; if (!m) continue; m.id = `M${c.seq++}`; novoId[id] = m.id; c.moradores[m.id] = m; }
    b.moradores = b.moradores.map(x => novoId[x] || x); b.lojas.forEach(l => { l.dono = novoId[l.dono] || l.dono; l.id = `J${c.seq++}`; }); c.bairros.push(b);
  }
}
/** Guarda uma lembrança no bairro. */
export function lembrar(b: Bairro, mes: number, t: string): void { b.mem.unshift({ m: mes, t }); if (b.mem.length > 20) b.mem.length = 20; }
/** Calendário: o que o mês tem de especial. */
export const calendario = (mes: number) => D.calendario[((mes % 12) + 12) % 12];
/** Período do dia pra ambientar um acontecimento. */
export const periodo = (rnd: Rnd = Math.random) => pick(D.periodos, rnd);
/** Os moradores vivos e que ainda moram no bairro. */
export const moradoresDe = (c: Cidade, b: number) => c.bairros[b].moradores.map(id => c.moradores[id]).filter(m => m && m.vivo && !m.mudou);

/** O que o jogo informa sobre o mês na cidade. */
export interface MesCtx { mes: number; violencia: Record<number, number>; mudouDono: number[]; jogadorEm?: number }
/** Vira o mês da cidade: bairros andam, lojas abrem e fecham, moradores mudam, coletivos começam e acabam. */
export function mesCidade(c: Cidade, k: MesCtx, rnd: Rnd = Math.random): { t: string; b: number; c?: string }[] {
  const out: { t: string; b: number; c?: string }[] = []; const cal = calendario(k.mes); const chuva = /chuva/.test(cal.clima);
  c.bairros.forEach((b, i) => {
    const v = k.violencia[i] || 0;
    // atributos voltam devagar pro normal, e a violência deixa marca
    for (const a of ATR) b.a[a] = cl(b.a[a] + (b.base[a] - b.a[a]) * 0.03);
    if (v) { b.a.tensao = cl(b.a.tensao + v * 3); b.a.comercio = cl(b.a.comercio - v * 2); b.a.confianca = cl(b.a.confianca - v * 1.5); if (v >= 2) lembrar(b, k.mes, `Tiroteio deixou o bairro em pânico.`); }
    if (k.mudouDono.includes(i)) { b.a.tensao = cl(b.a.tensao + 6); b.a.confianca = cl(b.a.confianca - 4); lembrar(b, k.mes, 'A área mudou de dono. Os moradores ficaram com medo.'); }
    b.a.comercio = cl(b.a.comercio + cal.comercio * 0.05);
    // coletivos
    b.coletivos = b.coletivos.filter(x => { if (x.ate > k.mes) return true; const C = D.coletivos.find(y => y.id === x.id); if (C) lembrar(b, k.mes, `Acabou: ${C.n.toLowerCase()}.`); return false; });
    for (const x of b.coletivos) { const C = D.coletivos.find(y => y.id === x.id); if (C) for (const [a, d] of Object.entries(C.fx)) if (ATR.includes(a as Atr)) b.a[a as Atr] = cl(b.a[a as Atr] + (d as number) * 0.25); }
    // lojas fecham quando o comércio cai e a tensão sobe; abrem quando o bairro tá bem
    for (const l of b.lojas) if (l.aberta && rnd() < D.lojas.fecha_base * (1 + Math.max(0, 50 - b.a.comercio) / 15 + Math.max(0, b.a.tensao - 50) / 20)) {
      l.aberta = false; l.fechou = k.mes; const anos = Math.max(1, Math.round((k.mes - l.desde) / 12)); lembrar(b, k.mes, `${l.n} fechou depois de ${anos} anos.`); out.push({ t: `${l.n}, em ${D.bairros[i].n}, fecha as portas depois de ${anos} anos.`, b: i });
    }
    const abertas = b.lojas.filter(l => l.aberta).length;
    if (abertas < D.lojas.por_bairro[1] + 1 && rnd() < D.lojas.abre_base * (b.a.comercio / 50) * (b.a.tensao < 60 ? 1 : 0.3)) { const l = novaLoja(c, i, k.mes, rnd); b.lojas.push(l); lembrar(b, k.mes, `Abriu ${l.n}.`); out.push({ t: `Inauguração em ${D.bairros[i].n}: abriu ${l.n}.`, b: i }); }
    if (b.lojas.length > 12) b.lojas = b.lojas.filter(l => l.aberta || k.mes - (l.fechou || 0) < 120).slice(-12);
    // moradores envelhecem, mudam, falecem; chega gente nova
    for (const m of moradoresDe(c, i)) {
      if (k.mes % 12 === 0) m.idade++;
      if (rnd() < D.cidade.morador_muda * (1 + b.a.tensao / 50)) { m.mudou = true; lembrar(b, k.mes, `${m.n} se mudou do bairro.`); out.push({ t: `${m.n} deixou ${D.bairros[i].n}.`, b: i }); }
      else if (m.idade > 60 && rnd() < D.cidade.morador_morre_idade * (m.idade - 55)) { m.vivo = false; lembrar(b, k.mes, `${m.n} faleceu. O bairro inteiro foi no velório.`); out.push({ t: `Morre ${m.n}, figura conhecida de ${D.bairros[i].n}.`, b: i }); }
    }
    b.moradores = b.moradores.filter(id => { const m = c.moradores[id]; return m && (m.vivo && !m.mudou || b.lojas.some(l => l.dono === id && l.aberta)); });
    while (moradoresDe(c, i).length < D.moradores_por_bairro) { const m = novoMorador(c, i, rnd); b.moradores.push(m.id); if (k.mes > 0) lembrar(b, k.mes, `${m.n} chegou no bairro.`); }
  });
  // um acontecimento coletivo num bairro
  if (rnd() < D.cidade.coletivo_mes) {
    const ok = D.coletivos.filter(x => !x.chuva || chuva); const C = pick(ok, rnd); const i = Math.floor(rnd() * c.bairros.length); const b = c.bairros[i];
    if (!b.coletivos.some(x => x.id === C.id)) { b.coletivos.push({ id: C.id, ate: k.mes + C.dur }); lembrar(b, k.mes, `${C.n}: ${C.d}`); out.push({ t: `${C.e} ${D.bairros[i].n}: ${C.d}`, b: i, c: C.id }); }
  }
  // limpa moradores que já não importam (memória curta e sem loja), pra não crescer sem fim
  const ids = Object.keys(c.moradores); if (ids.length > 300) for (const id of ids) { const m = c.moradores[id]; if ((!m.vivo || m.mudou) && !c.bairros.some(b => b.lojas.some(l => l.dono === id))) delete c.moradores[id]; }
  return out;
}
/** Uma frase do jeito do bairro agora (movimento, clima, comércio). */
export function ambiente(c: Cidade, i: number, mes: number, per: { n: string; e: string; d: string }): string[] {
  const b = c.bairros[i], cal = calendario(mes); const mov = b.a.comercio > 65 ? 'muito movimento' : b.a.comercio > 40 ? 'movimento normal' : 'rua parada';
  return [`${per.e} ${per.n}: ${per.d}`, `${cal.e} ${cal.n}, ${cal.clima}. ${cal.festa ? `Época de ${cal.festa}.` : ''}`, `🛍️ ${mov}; ${b.a.tensao > 65 ? 'clima tenso' : b.a.tensao > 45 ? 'clima normal' : 'clima tranquilo'}; custo de vida ${b.a.custo > 65 ? 'alto' : b.a.custo > 40 ? 'médio' : 'baixo'}.`];
}
/** Reputações separadas (começam do inicial do JSON). */
export const repsIniciais = (): Record<string, number> => ({ ...D.reputacoes.inicial });
/** Mexe numa reputação. */
export function mexerRep(r: Record<string, number>, k: string, d: number): void { r[k] = cl((r[k] ?? 50) + d); }
/** Opinião de um morador sobre o jogador: começa da reputação no bairro e muda com o que ele vive. */
export function opiniaoInicial(m: Morador, reps: Record<string, number>): number { return cl(Math.round((reps.comunidade ?? 50) * 0.7 + (m.jeito === 'generoso' ? 15 : m.jeito === 'desconfiado' || m.jeito === 'rabugento' ? -10 : 0) + 10)); }

/** Efeito de um acontecimento coletivo em quem mora no bairro (lote 05, parte 6). */
export function efeitoNoJogador(id: string | undefined): { humor?: number; saude?: number; grana?: number; jt: string } | null {
  const C = (D.coletivos as { id: string; jogador?: { humor?: number; saude?: number; grana?: number; jt: string } }[]).find(x => x.id === id); return C?.jogador ?? null;
}
