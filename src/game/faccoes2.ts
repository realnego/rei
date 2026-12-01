/**
 * Facções 2.0 — o mundo das organizações: identidade, chefes com perfil, idade e saúde, sucessão,
 * diplomacia com memória, fases (ascensão → dissolução), linha do tempo e novas organizações.
 * Tudo inventado. Regras em data/faccoes_mundo.json. Puro: o jogo passa território e guerras do mês;
 * o módulo devolve as notícias do que aconteceu. Sorteio injetado.
 */
import D from '../../data/faccoes_mundo.json';

type Rnd = () => number;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const ANO0 = 2026;
export const anoDe = (mes: number) => ANO0 + Math.floor(mes / 12);

/** Um chefe (atual ou antigo). */
export interface Lider { id: string; n: string; vulgo: string; g: 'm' | 'f'; idade: number; saude: number; perfil: string; desde: number; status: 'ativo' | 'preso' | 'morto' | 'sumido' | 'saiu' | 'deposto' | 'provisorio'; presoAte?: number; objetivo?: string; ate?: number }
/** Uma organização no mundo. */
export interface Faccao {
  id: string; n: string; s: string; c: string; simbolo: string; fundacao: number; fundadores: string[]; historia: string; cultura: string; codigo: string[]; fala: string; personalidade: string; reputacao: string;
  lider: Lider; ex: Lider[]; estab: number; uniao: number; influencia: number; notoriedade: number; comunidade: number; presenca: number; fase: string; viva: boolean; pai?: string;
  semTerr?: number; tl: { ano: number; m: number | null; t: string }[]; crise?: { ate: number; candidatos: Lider[]; tipo: string } | null; base: { estab: number; uniao: number; comunidade: number };
}
/** A relação entre duas organizações. */
export interface Rel { v: number; base: number; hist: { m: number; t: string }[]; tregua?: number; rompida?: number }
/** O mundo das facções. */
export interface Mundo { v: number; faccoes: Record<string, Faccao>; dipl: Record<string, Rel>; seq: number; amizades: Record<string, number> }
/** Uma coisa que aconteceu (vira notícia, log e linha do tempo). */
export interface Noticia { tipo: string; g?: string; t: string; b?: string }
/** O mínimo que o jogo sabe de cada facção (GANGS). */
export interface GangBase { n: string; s: string; c: string; pow: number; boss: string; bossN: string; q?: string }

export const DADOS = D;
const F = D.faccoes as Record<string, (typeof D.faccoes)['CM']>;
const PERFIS = D.perfis_lider as Record<string, Record<string, number | string>>;
const par = (a: string, b: string) => [a, b].sort().join('|');

/** Um nome de pessoa inventado. */
export function pessoa(rnd: Rnd, g?: 'm' | 'f'): { n: string; vulgo: string; g: 'm' | 'f' } {
  const gg = g || (rnd() < 0.8 ? 'm' : 'f'); const N = D.nomes;
  return { n: `${pick(gg === 'm' ? N.homens : N.mulheres, rnd)} ${pick(N.sobrenomes, rnd)}`, vulgo: pick(N.vulgos, rnd), g: gg };
}
/** Vulgos de quem tá vivo e conhecido no mundo (chefes, candidatos e ex-chefes que não morreram). */
function vulgosEmUso(m: Mundo, mes: number): Set<string> {
  const u = new Set<string>();
  for (const f of Object.values(m.faccoes)) { if (f.viva) u.add(f.lider.vulgo); for (const c of f.crise?.candidatos || []) u.add(c.vulgo); for (const x of f.ex) if (x.status === 'preso' || (x.status !== 'morto' && mes - (x.ate ?? mes) < 60)) u.add(x.vulgo); }
  return u;
}
function novoLider(m: Mundo, mes: number, rnd: Rnd, perfil?: string, idade?: number, evitar: string[] = []): Lider {
  const usados = vulgosEmUso(m, mes); for (const v of evitar) usados.add(v); let p = pessoa(rnd);
  for (let k = 0; k < 40 && usados.has(p.vulgo); k++) p = pessoa(rnd);
  if (usados.has(p.vulgo)) p = { ...p, vulgo: `${p.vulgo} ${p.n.split(' ').slice(-1)[0]}` };
  return { id: `L${m.seq++}`, ...p, idade: idade ?? 28 + Math.floor(rnd() * 22), saude: 60 + Math.floor(rnd() * 40), perfil: perfil || pick(Object.keys(PERFIS), rnd), desde: mes, status: 'ativo' };
}

/** Monta o mundo a partir das facções do jogo (save novo ou antigo). */
export function criarMundo(gangs: Record<string, GangBase>, mes: number, rnd: Rnd = Math.random): Mundo {
  const m: Mundo = { v: 1, faccoes: {}, dipl: {}, seq: 1, amizades: {} };
  for (const [id, G] of Object.entries(gangs)) adicionarFaccao(m, id, G, mes, rnd);
  for (const [a, b, v, t] of D.diplomacia_inicial as [string, string, number, string][]) if (m.faccoes[a] && m.faccoes[b]) m.dipl[par(a, b)] = { v, base: v, hist: t ? [{ m: -1, t }] : [] };
  for (const a of Object.keys(m.faccoes)) for (const b of Object.keys(m.faccoes)) if (a < b && !m.dipl[par(a, b)]) m.dipl[par(a, b)] = { v: 0, base: 0, hist: [] };
  return m;
}
/** Põe uma organização no mundo (usa a identidade do JSON se tiver). */
export function adicionarFaccao(m: Mundo, id: string, G: GangBase, mes: number, rnd: Rnd, extra: Partial<Faccao> = {}): Faccao {
  const I = F[id]; const vulgo = G.boss;
  const nomeReal = (G.bossN || '').replace(/\s*"[^"]+"\s*/, ' ').trim() || pessoa(rnd).n;
  const lider: Lider = { id: `L${m.seq++}`, n: nomeReal, vulgo, g: 'm', idade: I?.lider_idade ?? 35 + Math.floor(rnd() * 15), saude: 75, perfil: I?.lider_perfil ?? pick(Object.keys(PERFIS), rnd), desde: mes - 24, status: 'ativo' };
  const f: Faccao = {
    id, n: G.n, s: G.s, c: G.c, simbolo: I?.visual.simbolo || '🏴', fundacao: I?.fundacao ?? anoDe(mes), fundadores: I?.fundadores ?? [lider.vulgo], historia: I?.historia ?? '', cultura: I?.cultura ?? '', codigo: I?.codigo ?? ['Palavra dada é palavra cumprida'],
    fala: I?.fala ?? '', personalidade: I?.personalidade ?? 'nova', reputacao: I?.reputacao ?? 'Pouca gente conhece.', lider, ex: [], estab: I?.estab ?? 55, uniao: I?.uniao ?? 55, influencia: G.pow, notoriedade: G.pow * 0.8, comunidade: I?.comunidade ?? 40,
    presenca: 0, fase: 'estavel', viva: true, tl: [], crise: null, base: { estab: I?.estab ?? 55, uniao: I?.uniao ?? 55, comunidade: I?.comunidade ?? 40 }, ...extra,
  };
  if (I) { f.tl.push({ ano: I.fundacao, m: null, t: `Fundação ${artigo(f)}, por ${I.fundadores.join(' e ')}.` }); for (const [n, de, ate, fim] of I.lideres_antigos as [string, number, number, string][]) f.tl.push({ ano: de, m: null, t: `${n} assume o comando.` }, { ano: ate, m: null, t: `${n} sai do comando (${fim}).` }); f.tl.push({ ano: anoDe(mes) - 2, m: null, t: `${lider.vulgo} assume o comando.` }); f.tl.sort((a, b) => a.ano - b.ano); }
  m.faccoes[id] = f; return f;
}
/** "do Comando Mangue" / "da Liga do Beberibe" */
export const artigo = (f: Faccao) => (/^(Liga|Família|Tropa|Irmandade|Frente|Turma|Firma)/.test(f.n) ? 'da ' : 'do ') + f.n;

/** O estado diplomático entre duas organizações. */
export function estado(m: Mundo, a: string, b: string, mes: number): { id: string; n: string; v: number } {
  const r = m.dipl[par(a, b)]; if (!r) return { id: 'neutra', n: 'Neutralidade', v: 0 };
  if (r.tregua && r.tregua > mes) return { id: 'tregua', n: 'Trégua', v: r.v };
  if (r.rompida && mes - r.rompida < 12) return { id: 'rompida', n: 'Acordo rompido', v: r.v };
  const E = D.diplomacia_estados.find(e => r.v >= e.min) || D.diplomacia_estados[D.diplomacia_estados.length - 1]; return { id: E.id, n: E.n, v: Math.round(r.v) };
}
/** Muda a relação e guarda o porquê. */
export function mexerDipl(m: Mundo, a: string, b: string, d: number, mes: number, t?: string): void {
  const k = par(a, b); const r = (m.dipl[k] ??= { v: 0, base: 0, hist: [] }); r.v = cl(r.v + d, -100, 100);
  if (t) { r.hist.unshift({ m: mes, t }); r.hist.length = Math.min(r.hist.length, 8); }
}
/** Perfil do chefe (pesos de decisão). */
export const perfil = (f: Faccao) => PERFIS[f.lider.perfil] || PERFIS.conciliador;
/** Vontade de guerra da facção neste mês (o jogo usa pra sortear quem ataca). */
export function vontadeGuerra(m: Mundo, g: string): number { const f = m.faccoes[g]; if (!f || !f.viva) return 0; return (perfil(f).guerra as number) * (f.crise ? 0.4 : 1) * (0.5 + f.estab / 100); }
/** Pode atacar? Aliança, amizade e trégua seguram a guerra. */
export function podeAtacar(m: Mundo, a: string, b: string, mes: number): boolean { const e = estado(m, a, b, mes).id; return !['alianca', 'amizade', 'tregua'].includes(e); }

export function lembrar(f: Faccao, mes: number, t: string) { f.tl.push({ ano: anoDe(mes), m: mes, t }); if (f.tl.length > 60) f.tl.splice(0, f.tl.length - 60); }
function fase(f: Faccao, presencaAntes: number): string {
  if (!f.viva) return 'dissolvida'; if (f.uniao < 20) return 'fragmentada'; if (f.estab < 30 || f.crise) return 'crise';
  if (f.presenca > presencaAntes && f.estab > 55) return 'ascensao'; if (f.presenca < presencaAntes && f.influencia < 45) return 'declinio';
  if (f.estab > 50) return 'estavel'; return 'estagnada';
}

/** O que o jogo informa sobre o mês. */
export interface MesCtx { mes: number; territorios: Record<string, number>; guerras: { a: string; b: string; venceu?: string }[]; operacoes: number; jogadorFaccao?: string | null; /** facção que o jogador comanda: o destino do chefe é ele quem decide */ liderJogador?: string | null }

/** Vira o mês do mundo das facções. Devolve as notícias. */
export function mesMundo(m: Mundo, c: MesCtx, rnd: Rnd = Math.random): Noticia[] {
  const out: Noticia[] = []; const L = D.lider; const vivas = () => Object.values(m.faccoes).filter(f => f.viva);
  for (const f of vivas()) {
    const antes = f.presenca; f.presenca = c.territorios[f.id] || 0; const P = perfil(f); const ld = f.lider;
    // o chefe envelhece e pode cair
    if (c.mes % 12 === 0) ld.idade++;
    ld.saude = cl(ld.saude + (rnd() < 0.5 ? -1 : 0.5) - Math.max(0, ld.idade - 55) * 0.05);
    const emGuerra = c.guerras.some(w => w.a === f.id || w.b === f.id);
    const pMorte = L.morte_base + Math.max(0, ld.idade - 50) * L.morte_idade + (emGuerra ? L.morte_guerra : 0) + (ld.saude < 25 ? 0.01 : 0);
    const pPrisao = L.prisao + f.notoriedade * L.prisao_notoriedade + c.operacoes * 0.002;
    let cai: Lider['status'] | null = null, motivo = '';
    if (!f.crise && ld.status !== 'provisorio' && f.id !== c.liderJogador) {
      const r = rnd();
      if (r < pMorte) { cai = 'morto'; motivo = ld.idade > 65 ? 'morreu de causas naturais' : 'morreu'; }
      else if (r < pMorte + pPrisao) { cai = 'preso'; motivo = 'foi preso numa operação'; ld.presoAte = c.mes + 60 + Math.floor(rnd() * 120); }
      else if (r < pMorte + pPrisao + L.sumir) { cai = 'sumido'; motivo = 'sumiu sem deixar rastro'; }
      else if (r < pMorte + pPrisao + L.sumir + L.abandono * (P.diplomacia as number)) { cai = 'saiu'; motivo = 'largou o comando e foi viver outra vida'; }
      else if (f.uniao < L.deposto_uniao && rnd() < L.deposto) { cai = 'deposto'; motivo = 'perdeu o apoio da tropa e foi afastado'; }
    } else if (ld.status === 'provisorio' && c.mes - ld.desde >= 6) { ld.status = 'ativo'; lembrar(f, c.mes, `${ld.vulgo} deixa de ser provisório e assume de vez.`); }
    if (cai) { ld.status = cai; ld.ate = c.mes; f.ex.unshift(ld); f.ex.length = Math.min(f.ex.length, 8); lembrar(f, c.mes, `${ld.vulgo} ${motivo}.`); out.push({ tipo: `lider_${cai}`, g: f.id, t: `${ld.vulgo}, chefe ${artigo(f)}, ${motivo}.` }); iniciarCrise(m, f, c.mes, rnd); out.push({ tipo: 'crise', g: f.id, t: `Crise de sucessão ${artigo(f).replace(/^do /, 'no ').replace(/^da /, 'na ')}: ninguém sabe quem manda agora.` }); }
    // crise de sucessão que vence neste mês
    if (f.crise && f.crise.ate <= c.mes) out.push(...resolverCrise(m, f, c.mes, rnd));
    // indicadores andam com o chefe, a guerra e o território
    f.estab = cl(f.estab + ((f.base.estab - f.estab) * 0.05) + ((P.carisma as number) - 0.5) * 2 - (emGuerra ? 2 : 0) + (f.presenca > antes ? 1 : f.presenca < antes ? -3 : 0) - (f.crise ? 4 : 0));
    f.uniao = cl(f.uniao + ((f.base.uniao - f.uniao) * 0.04) + ((P.carisma as number) - 0.5) * 2 + ((P.tradicao as number) - 0.5) - (f.crise ? 3 : 0) - (f.presenca < antes ? 2 : 0));
    // influência e notoriedade buscam um alvo (território e estabilidade), sem encostar no teto à toa
    f.influencia = cl(f.influencia + (Math.min(100, 12 + f.presenca * 9 + f.estab * 0.25) - f.influencia) * 0.06);
    f.notoriedade = cl(f.notoriedade + (Math.min(100, 8 + f.presenca * 7 + (emGuerra ? 25 : 0)) - f.notoriedade) * 0.08);
    f.comunidade = cl(f.comunidade + ((f.base.comunidade - f.comunidade) * 0.05) - (emGuerra ? 3 : 0) + ((P.ganancia as number) < 0.5 ? 0.5 : -0.5));
    const fs = fase(f, antes); if (fs !== f.fase) { if (['crise', 'fragmentada', 'declinio', 'ascensao'].includes(fs)) { lembrar(f, c.mes, `Entra em ${(D.fases.find(x => x.id === fs) || { n: fs }).n.toLowerCase()}.`); out.push({ tipo: 'fase', g: f.id, t: `${f.n}: ${(D.fases.find(x => x.id === fs) || { n: fs }).n.toLowerCase()}.` }); } f.fase = fs; }
    // sem território por muito tempo, ou nanica e fraca: acaba ou é engolida por outra
    f.semTerr = f.presenca === 0 ? (f.semTerr || 0) + 1 : 0;
    if (c.jogadorFaccao !== f.id) {
      if (f.presenca === 0 && ((f.estab < 25 || f.uniao < 20) && rnd() < 0.08 || f.semTerr >= 18)) out.push(dissolver(m, f, c.mes, 'perdeu o território e a tropa se espalhou'));
      else if (f.presenca <= 1 && f.influencia < 25 && f.estab < 40 && rnd() < 0.03) { const maior = vivas().filter(x => x !== f && podeAtacar(m, x.id, f.id, c.mes) === false || x.influencia > 50).sort((a, b) => b.influencia - a.influencia)[0]; out.push(dissolver(m, f, c.mes, maior ? `foi engolida ${artigo(maior)}` : 'ficou pequena demais pra continuar')); }
    }
  }
  // guerras do mês mexem na diplomacia
  for (const w of c.guerras) if (m.faccoes[w.a] && m.faccoes[w.b]) mexerDipl(m, w.a, w.b, -6, c.mes, w.venceu ? `guerra em ${anoDe(c.mes)}` : undefined);
  // diplomacia anda sozinha, puxada pelos chefes
  const V = vivas();
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const a = V[i], b = V[j], k = par(a.id, b.id), r = (m.dipl[k] ??= { v: 0, base: 0, hist: [] }); const pa = perfil(a), pb = perfil(b);
    const dip = ((pa.diplomacia as number) + (pb.diplomacia as number)) / 2, gue = ((pa.guerra as number) + (pb.guerra as number)) / 2;
    const amigos = m.amizades[par(a.lider.id, b.lider.id)] || 0;
    r.v = cl(r.v + (r.base - r.v) * 0.02 + (dip - gue) * 0.8 + amigos * 0.02, -100, 100);
    const e = estado(m, a.id, b.id, c.mes).id;
    if (e === 'conflito' && dip > 0.45 && rnd() < 0.03) { r.tregua = c.mes + 12; r.v = Math.max(r.v, -30); r.hist.unshift({ m: c.mes, t: `trégua de ${anoDe(c.mes)}` }); lembrar(a, c.mes, `Trégua com ${b.n}.`); lembrar(b, c.mes, `Trégua com ${a.n}.`); out.push({ tipo: 'tregua', g: a.id, b: b.id, t: `${a.n} e ${b.n} anunciam trégua.` }); }
    else if ((e === 'alianca' || e === 'amizade') && ((pa.ganancia as number) + (pb.desconfianca as number)) / 2 > 0.6 && rnd() < 0.012) { r.v -= 45; r.rompida = c.mes; r.hist.unshift({ m: c.mes, t: `rompimento de ${anoDe(c.mes)}` }); lembrar(a, c.mes, `Rompe com ${b.n}.`); lembrar(b, c.mes, `Rompe com ${a.n}.`); out.push({ tipo: 'rompimento', g: a.id, b: b.id, t: `${a.n} rompe com ${b.n}. O acordo acabou.` }); }
    else if (e === 'neutra' && dip > 0.6 && rnd() < 0.01) { r.v += 30; r.hist.unshift({ m: c.mes, t: `acordo de ${anoDe(c.mes)}` }); lembrar(a, c.mes, `Acordo com ${b.n}.`); lembrar(b, c.mes, `Acordo com ${a.n}.`); out.push({ tipo: 'acordo', g: a.id, b: b.id, t: `${a.n} e ${b.n} fecham acordo de convivência.` }); }
    // amizade pessoal entre chefes nasce devagar
    if (rnd() < 0.01) m.amizades[par(a.lider.id, b.lider.id)] = cl((m.amizades[par(a.lider.id, b.lider.id)] || 0) + (dip > 0.5 ? 25 : -15), -100, 100);
  }
  // chefe preso sai da cadeia
  for (const f of Object.values(m.faccoes)) for (const x of f.ex) if (x.status === 'preso' && (x.presoAte || 0) <= c.mes) { x.status = 'saiu'; lembrar(f, c.mes, `${x.vulgo}, ex-chefe, sai da cadeia.`); out.push({ tipo: 'solto', g: f.id, t: `${x.vulgo}, ex-chefe ${artigo(f)}, deixa a cadeia depois de anos.` }); }
  // organização nova surge
  const ND = D.nova_faccao; const nv = vivas().length;
  if (nv < ND.max_vivas && (nv < ND.min_vivas || rnd() < ND.chance_mes)) out.push(novaFaccao(m, c.mes, rnd));
  return out;
}

/** Tira o chefe (o jogador que largou o comando, por exemplo) e abre a crise de sucessão. */
export function derrubarLider(m: Mundo, f: Faccao, mes: number, status: Lider['status'], motivo: string, rnd: Rnd = Math.random): Noticia[] {
  const ld = f.lider; ld.status = status; ld.ate = mes; f.ex.unshift(ld); f.ex.length = Math.min(f.ex.length, 8); lembrar(f, mes, `${ld.vulgo} ${motivo}.`);
  iniciarCrise(m, f, mes, rnd);
  return [{ tipo: `lider_${status}`, g: f.id, t: `${ld.vulgo}, chefe ${artigo(f)}, ${motivo}.` }, { tipo: 'crise', g: f.id, t: `Crise de sucessão ${artigo(f).replace(/^do /, 'no ').replace(/^da /, 'na ')}: ninguém sabe quem manda agora.` }];
}
function iniciarCrise(m: Mundo, f: Faccao, mes: number, rnd: Rnd) {
  const c1 = novoLider(m, mes, rnd, undefined, 30 + Math.floor(rnd() * 20)); const c2 = novoLider(m, mes, rnd, undefined, 25 + Math.floor(rnd() * 25), [c1.vulgo]);
  const cands = [c1, c2];
  f.crise = { ate: mes + 2 + Math.floor(rnd() * 3), candidatos: cands, tipo: 'sucessao' };
  f.lider = { ...cands[0], status: 'provisorio', vulgo: cands[0].vulgo, desde: mes };
  f.estab = cl(f.estab - 15); f.uniao = cl(f.uniao - 8);
}
/** O jogador apoia um candidato (pesa no desfecho). */
export function apoiar(m: Mundo, g: string, idx: number): void { const f = m.faccoes[g]; if (f?.crise) (f.crise as { apoio?: number }).apoio = idx; }

/** Resolve a crise de sucessão. */
export function resolverCrise(m: Mundo, f: Faccao, mes: number, rnd: Rnd): Noticia[] {
  const cr = f.crise!; const S = D.sucessao.desfechos; const fraca = f.presenca <= 1 && f.estab < 40;
  const pesos = S.map(d => (d.so_fraca && !fraca) ? 0 : Math.max(1, d.peso + d.uniao * (50 - f.uniao) / 5 * -1 + (fraca && (d.id === 'acaba' || d.id === 'perde') ? 10 : 0)));
  let r = rnd() * pesos.reduce((a, b) => a + b, 0); let des = S[0]; for (let i = 0; i < S.length; i++) { r -= pesos[i]; if (r < 0) { des = S[i]; break; } }
  const apoio = (cr as { apoio?: number }).apoio; const vencedor = cr.candidatos[apoio ?? (rnd() < 0.5 ? 0 : 1)] || cr.candidatos[0];
  f.crise = null; const out: Noticia[] = [];
  const assume = (x: Lider, t: string) => { f.lider = { ...x, status: 'ativo', desde: mes }; lembrar(f, mes, t); out.push({ tipo: 'sucessao', g: f.id, t: `${f.n}: ${t}` }); };
  switch (des.id) {
    case 'assume': assume(vencedor, `${vencedor.vulgo} assume o comando.`); f.estab = cl(f.estab + 10); break;
    case 'disputa': { const perde = cr.candidatos.find(x => x !== vencedor)!; assume(vencedor, `${vencedor.vulgo} vence a disputa com ${perde.vulgo} e assume.`); f.uniao = cl(f.uniao - 12); perde.status = 'saiu'; f.ex.unshift({ ...perde, ate: mes }); break; }
    case 'provisoria': f.lider = { ...vencedor, status: 'provisorio', desde: mes }; lembrar(f, mes, `${vencedor.vulgo} assume de forma provisória.`); out.push({ tipo: 'sucessao', g: f.id, t: `${f.n}: ${vencedor.vulgo} assume de forma provisória.` }); break;
    case 'perde': assume(vencedor, `${vencedor.vulgo} assume uma facção enfraquecida.`); f.influencia = cl(f.influencia - 20); f.estab = cl(f.estab - 10); break;
    case 'divide': if (Object.values(m.faccoes).filter(x => x.viva).length >= D.nova_faccao.max_vivas) { assume(vencedor, `${vencedor.vulgo} assume depois de muita briga interna.`); f.uniao = cl(f.uniao - 15); break; } { const perde = cr.candidatos.find(x => x !== vencedor)!; assume(vencedor, `${vencedor.vulgo} assume, mas parte da tropa não aceita.`); const nova = novaFaccao(m, mes, rnd, f, perde); out.push(nova); f.uniao = cl(f.uniao - 20); break; }
    case 'acaba': out.push(dissolver(m, f, mes, 'ninguém conseguiu segurar o comando')); break;
  }
  return out;
}
/** A organização acaba. */
export function dissolver(m: Mundo, f: Faccao, mes: number, porque: string): Noticia {
  f.viva = false; f.fase = 'dissolvida'; lembrar(f, mes, `Fim ${artigo(f)}: ${porque}.`);
  return { tipo: 'dissolvida', g: f.id, t: `${f.n} deixa de existir: ${porque}.` };
}
/** Surge uma organização nova (dissidente de outra, ou do nada). */
export function novaFaccao(m: Mundo, mes: number, rnd: Rnd, mae?: Faccao, chefe?: Lider): Noticia {
  const N = D.nova_faccao; let n = ''; for (let k = 0; k < 20; k++) { n = `${pick(N.prefixos, rnd)} ${pick(N.lugares, rnd)}`; if (!Object.values(m.faccoes).some(f => f.n === n)) break; }
  const id = 'N' + (m.seq++); const s = n.split(' ').map(w => w[0]).join('').replace(/[^A-Z]/g, '').slice(0, 3) || 'NV';
  const ld = chefe ? { ...chefe, status: 'ativo' as const, desde: mes } : novoLider(m, mes, rnd);
  const G: GangBase = { n, s, c: pick(N.cores, rnd), pow: mae ? Math.round(mae.influencia * 0.4) : 30 + Math.floor(rnd() * 15), boss: ld.vulgo, bossN: `${ld.n.split(' ')[0]} "${ld.vulgo}" ${ld.n.split(' ').slice(1).join(' ')}` };
  const f = adicionarFaccao(m, id, G, mes, rnd, { simbolo: pick(N.simbolos, rnd), fundacao: anoDe(mes), fundadores: [ld.vulgo], pai: mae?.id, historia: mae ? `Nasceu de uma divisão ${artigo(mae)}, quando ${ld.vulgo} não aceitou o novo comando.` : `Surgiu em ${anoDe(mes)} juntando gente que não tinha lugar nas organizações antigas.`, cultura: mae ? 'Ainda carrega os costumes da organização de onde saiu, e a mágoa também.' : 'Nova e sem tradição: cada um puxa pra um lado.', estab: 45, uniao: mae ? 60 : 45, comunidade: 35, base: { estab: 50, uniao: 55, comunidade: 35 } });
  f.lider = ld; f.tl = [{ ano: anoDe(mes), m: mes, t: `Fundação ${artigo(f)}${mae ? `, dissidência ${artigo(mae)}` : ''}.` }];
  for (const o of Object.keys(m.faccoes)) if (o !== id) m.dipl[par(id, o)] = { v: o === mae?.id ? -60 : -10, base: o === mae?.id ? -50 : -10, hist: o === mae?.id ? [{ m: mes, t: 'a divisão' }] : [] };
  if (mae) lembrar(mae, mes, `Parte da tropa sai e funda ${f.n}.`);
  return { tipo: 'nova', g: id, t: `Surge uma organização nova na cidade: ${f.n}${mae ? `, dissidência ${artigo(mae)}` : ''}.` };
}
/** O que o jogo precisa pra pôr a facção nova no mapa (GANGS). */
export const comoGang = (f: Faccao): GangBase => ({ n: f.n, s: f.s, c: f.c, pow: Math.round(f.influencia), boss: f.lider.vulgo, bossN: `${f.lider.n.split(' ')[0]} "${f.lider.vulgo}" ${f.lider.n.split(' ').slice(1).join(' ')}`, q: f.cultura });
