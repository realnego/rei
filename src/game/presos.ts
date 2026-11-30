/**
 * Convivência na cadeia: os outros presos (nome, vulgo, facção, crime, pena, história, jeito), a cela
 * superlotada, as rixas e os agentes penitenciários com quem dá pra desenrolar (corrupção).
 * As facções são as mesmas da rua. Regras e textos em data/cadeia_convivio.json; o crime e a pena dos
 * presos vêm do código penal (src/game/penal.ts). Puro: sorteio injetado, nada de estado global.
 */
import DADOS from '../../data/cadeia_convivio.json';
import { CRIMES, dosar } from './penal';

/** Um preso. */
export interface Preso {
  id: string; nome: string; vulgo: string; idade: number; faccao: string | null; tp: string; pena: number; cumprido: number;
  historia: string; traco: string; rel: number; conhece: number; naCela: boolean; frente?: boolean; ultimo?: number; protege?: number; isolado?: number; doBonde?: boolean;
}
/** Um agente penitenciário. */
export interface Guarda { id: string; nome: string; traco: string; rel: number; conhece: number; ultimo?: number }
/** Tudo da convivência de quem tá preso. */
export interface Convivio { cela: { n: string; lotacao: number; vagas: number }; presos: Preso[]; guardas: Guarda[]; seq: number; aviso?: number }
/** Contexto do jogo que a cadeia precisa. */
export interface Ctx { faccoes: string[]; side: string | null; separacao?: number; relFac?: Record<string, number>; bairros: string[]; mes: number; estudo?: boolean; amigos?: { nome: string; vulgo?: string }[] }
/** O que voltou de uma interação. `fx` usa as mesmas chaves dos efeitos da cadeia (src/game/cadeia.ts). */
export interface Result { msg: string; fx: Record<string, unknown>; luta?: { n: string; hp: number; atk: [number, number]; acc: number; alvo: string }; erro?: string; revelou?: boolean }

export const CONV = DADOS;
type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const C = DADOS.cela;
const TR = DADOS.tracos as Record<string, { n: string; d: string; rel0: number; briga: number; golpe?: number; dica?: boolean; x9?: boolean }>;
const GT = DADOS.guardas.tracos as Record<string, { n: string; d: string; aceita: number; denuncia: number; preco: number }>;

function sorteiaPeso<T extends { peso: number }>(l: T[], rnd: Rnd): T { const tot = l.reduce((s, x) => s + x.peso, 0); let r = rnd() * tot; for (const x of l) { r -= x.peso; if (r < 0) return x; } return l[l.length - 1]; }

/** Relação inicial pela facção: mesma facção é parceiro, facção rival começa torto. */
export function relInicial(faccao: string | null, ctx: Ctx, traco: string): number {
  let r = TR[traco]?.rel0 ?? 0;
  if (faccao && ctx.side) r += faccao === ctx.side ? 25 : -20;
  if (faccao && ctx.relFac) r += Math.round((ctx.relFac[faccao] || 0) / 4);
  return Math.max(-100, Math.min(100, r));
}

/** Gera um preso. Na cela, a maioria é da tua facção (a cadeia separa por facção). */
export function gerarPreso(id: string, ctx: Ctx, naCela: boolean, rnd: Rnd = Math.random): Preso {
  // quanto a unidade separa por facção (Barro Alto quase tudo; colônia do semiaberto bem menos)
  const fac = naCela && ctx.side ? (rnd() < (ctx.separacao ?? 0.75) ? ctx.side : (ctx.faccoes.length && rnd() < 0.5 ? pick(ctx.faccoes, rnd) : null)) : (ctx.faccoes.length && rnd() < 0.8 ? pick(ctx.faccoes, rnd) : null);
  const tp = sorteiaPeso(DADOS.crimes, rnd).tp; const T = CRIMES[tp];
  const pena = Math.max(6, Math.round(dosar(tp).definitiva * (1 + rnd() * 0.8)));
  const traco = pick(Object.keys(TR), rnd); const bairro = ctx.bairros.length ? pick(ctx.bairros, rnd) : 'Recife';
  const hs = (DADOS.historias as Record<string, string[]>)[tp] || ['Não conta o que fez.'];
  return {
    id, nome: `${pick(DADOS.nomes, rnd)} ${pick(DADOS.sobrenomes, rnd)}`, vulgo: pick(DADOS.apelidos, rnd), idade: 18 + Math.floor(rnd() * 35),
    faccao: fac, tp: T ? tp : 'trafico', pena, cumprido: Math.floor(rnd() * pena * 0.6), historia: pick(hs, rnd).replace('{bairro}', bairro),
    traco, rel: relInicial(fac, ctx, traco), conhece: 0, naCela,
  };
}

/** Monta a cela, o pavilhão e os agentes de plantão. Parceiros do bonde que estão presos caem na tua cela. */
export function gerarConvivio(ctx: Ctx, rnd: Rnd = Math.random): Convivio {
  const cv: Convivio = { cela: { n: `Cela ${1 + Math.floor(rnd() * 24)}`, lotacao: C.lotacao[0] + Math.floor(rnd() * (C.lotacao[1] - C.lotacao[0] + 1)), vagas: C.vagas }, presos: [], guardas: [], seq: 0 };
  for (let k = 0; k < C.colegas; k++) { const p = gerarPreso(`p${cv.seq++}`, ctx, true, rnd); cv.presos.push(p); vulgoUnico(cv, p, rnd); }
  (ctx.amigos || []).slice(0, 2).forEach((a, k) => { const p = cv.presos[k]; if (!p) return; p.nome = a.nome; p.vulgo = a.vulgo || p.vulgo; p.faccao = ctx.side; p.rel = 60; p.conhece = 2; p.doBonde = true; p.traco = 'tranquilo'; });
  for (let k = 0; k < C.pavilhao; k++) { const p = gerarPreso(`p${cv.seq++}`, ctx, false, rnd); cv.presos.push(p); vulgoUnico(cv, p, rnd); }
  // o frente da tua facção no pavilhão, se tu fechou com uma
  const fr = cv.presos.find(p => !p.naCela && p.faccao === ctx.side); if (fr) { fr.frente = true; fr.traco = 'veterano'; }
  const ns = [...DADOS.guardas.nomes];
  for (let k = 0; k < DADOS.guardas.quantos; k++) { const n = ns.splice(Math.floor(rnd() * ns.length), 1)[0]; cv.guardas.push({ id: `g${k}`, nome: n, traco: pick(Object.keys(GT), rnd), rel: 0, conhece: 0 }); }
  return cv;
}

/** Rixa: relação muito ruim. */
export const temRixa = (p: Preso) => p.rel <= C.rixa_abaixo;
/** Chapa: relação muito boa. */
export const ehChapa = (p: Preso) => p.rel >= C.amigo_acima;
/** O que dá pra saber do preso: crime e pena depois de 1 conversa; o jeito dele depois de 2. */
export const sabeCrime = (p: Preso) => p.conhece >= 1 || p.doBonde === true;
export const sabeJeito = (p: Preso) => p.conhece >= 2 || p.doBonde === true;
export const nomeTraco = (t: string) => TR[t]?.n || t;
export const descTraco = (t: string) => TR[t]?.d || '';
export const nomeTracoGuarda = (t: string) => GT[t]?.n || t;
export const descTracoGuarda = (t: string) => GT[t]?.d || '';

/** Troca o vulgo se já tem outro preso com o mesmo (dois "Ceguinho" no pavilhão confunde). */
function vulgoUnico(cv: Convivio, p: Preso, rnd: Rnd): void {
  for (let k = 0; k < 30 && cv.presos.some(x => x !== p && x.vulgo === p.vulgo); k++) p.vulgo = pick(DADOS.apelidos, rnd);
}
const mexe = (p: Preso, d: number) => { p.rel = Math.max(-100, Math.min(100, p.rel + d)); };

/** Interage com um preso (uma vez por mês cada). */
export function interagir(cv: Convivio, id: string, acao: string, ctx: Ctx & { grana: number }, rnd: Rnd = Math.random): Result {
  const p = cv.presos.find(x => x.id === id); const A = DADOS.acoes.find(a => a.id === acao) as (typeof DADOS.acoes)[number] & Record<string, unknown>;
  if (!p || !A) return { msg: '', fx: {}, erro: 'Não achou' };
  if (p.ultimo === ctx.mes) return { msg: '', fx: {}, erro: `Já trocou ideia com ${p.vulgo} esse mês` };
  if (p.isolado && p.isolado > ctx.mes) return { msg: '', fx: {}, erro: `${p.vulgo} tá no castigo` };
  if (A.min_rel != null && p.rel < (A.min_rel as number)) return { msg: '', fx: {}, erro: `${p.vulgo} ainda não tem essa intimidade contigo` };
  if (A.precisa_side && !ctx.side) return { msg: '', fx: {}, erro: 'Tu não fechou com facção nenhuma' };
  if (A.precisa_estudo && !ctx.estudo) return { msg: '', fx: {}, erro: 'Precisa saber ler e escrever bem (ensino médio)' };
  const custo = (A.custo as number) || (A.aposta as number) || 0; if (custo > ctx.grana) return { msg: '', fx: {}, erro: 'Sem dinheiro' };
  p.ultimo = ctx.mes; const T = TR[p.traco] || TR.tranquilo; const fx: Record<string, unknown> = {}; let msg = '';
  if (A.custo) fx.grana = -(A.custo as number);
  if (typeof A.rel === 'number') mexe(p, A.rel as number);
  if (A.humor) fx.humor = A.humor; if (A.comport) fx.comport = A.comport; if (A.prep) fx.prep = A.prep;
  switch (acao) {
    case 'conversar': { p.conhece++; const T0 = CRIMES[p.tp]; msg = p.conhece === 1 ? `${p.vulgo} contou: “${p.historia}” Pegou ${Math.round(p.pena / 12)} anos por ${T0.n.toLowerCase()}.` : p.conhece === 2 ? `Tu sacou o jeito de ${p.vulgo}: ${T.d.toLowerCase()}` : `Trocou ideia com ${p.vulgo} sobre a família e a rua.`; return { msg, fx, revelou: p.conhece <= 2 }; }
    case 'jumbo': msg = `Dividiu o jumbo com ${p.vulgo}. Ele não esquece isso.`; break;
    case 'domino': { const ganhou = rnd() < 0.5; fx.grana = ganhou ? A.aposta : -(A.aposta as number); msg = ganhou ? `Bateu o dominó em cima de ${p.vulgo}. +R$ ${A.aposta}.` : `${p.vulgo} bateu antes. Perdeu R$ ${A.aposta}.`; if (!ganhou && T.briga > 0.3) mexe(p, 2); break; }
    case 'carta': msg = `Ajudou ${p.vulgo} a escrever pro juiz pedindo revisão. Ele te olha diferente agora.`; break;
    case 'favor': {
      if (T.golpe && rnd() < T.golpe) { mexe(p, -5); return { msg: `${p.vulgo} prometeu e não cumpriu. Malandro é malandro.`, fx }; }
      const F = pick(DADOS.favores.filter(f => f.id !== 'dica' || T.dica), rnd) as (typeof DADOS.favores)[number] & { protege?: number };
      Object.assign(fx, F.fx); if (F.protege) p.protege = ctx.mes + F.protege; msg = F.msg.replace('{a}', p.vulgo); break;
    }
    case 'recrutar': {
      if (p.faccao === ctx.side) return { msg: `${p.vulgo} já é da tua facção.`, fx };
      const ch = 0.25 + (p.rel - 40) / 120 + (p.faccao ? -0.2 : 0.15);
      if (rnd() < ch) { p.faccao = ctx.side; mexe(p, 10); fx.facc = 4; fx.prep = 3; msg = `${p.vulgo} fechou com a tua facção.`; }
      else { mexe(p, p.faccao ? -15 : -4); msg = p.faccao ? `${p.vulgo} não larga a facção dele. E não gostou do convite.` : `${p.vulgo} disse que prefere ficar no seguro.`; }
      break;
    }
    case 'provocar': msg = `Tirou onda com ${p.vulgo} na frente da cela. Uns riram, ele não.`; if (rnd() < T.briga) return { msg: msg + ' Ele partiu pra cima!', fx, luta: luta(p) }; break;
    case 'briga': return { msg: `Tu partiu pra cima de ${p.vulgo}.`, fx: { ...fx, falta: 'media' }, luta: luta(p) };
    case 'dedurar': { fx.x9 = rnd() < 0.4; p.isolado = ctx.mes + 6; msg = `Contou pro agente o que ${p.vulgo} esconde. Ele foi pro castigo.${fx.x9 ? ' E alguém viu tu conversando com o agente...' : ''}`; break; }
  }
  return { msg, fx };
}
function luta(p: Preso) { return { n: `${p.vulgo}`, hp: 30 + Math.round(p.idade / 3), atk: [5, 12] as [number, number], acc: 0.55, alvo: p.id }; }

/** Preço de um pedido com o agente (antes da inflação). */
export function precoPedido(g: Guarda, pedido: string): number {
  const P = DADOS.guardas.pedidos.find(x => x.id === pedido); if (!P) return 0;
  return Math.round(P.preco * (GT[g.traco]?.preco ?? 1) * (1 - Math.min(0.3, Math.max(0, g.rel) / 300)));
}

/** Desenrola um pedido com o agente: ele aceita, recusa ou te entrega (falta grave e processo por corrupção ativa). */
export function subornar(cv: Convivio, gid: string, pedido: string, ctx: { grana: number; mes: number }, rnd: Rnd = Math.random): Result & { aceitou?: boolean; entregou?: boolean; preco?: number } {
  const g = cv.guardas.find(x => x.id === gid), P = DADOS.guardas.pedidos.find(x => x.id === pedido); if (!g || !P) return { msg: '', fx: {}, erro: 'Não achou' };
  const preco = precoPedido(g, pedido); if (ctx.grana < preco) return { msg: '', fx: {}, erro: 'Sem dinheiro' };
  const T = GT[g.traco]; g.conhece = Math.max(g.conhece, 1);
  const ac = Math.min(0.97, T.aceita + Math.max(0, g.rel) / 400);
  if (rnd() < ac) { g.rel = Math.min(100, g.rel + 4); return { msg: `${g.nome} pegou o dinheiro e resolveu: ${P.n.toLowerCase()}.`, fx: { ...P.fx, grana: -preco }, aceitou: true, preco }; }
  if (rnd() < T.denuncia) { g.rel -= 30; return { msg: `${g.nome} recusou e fez relatório: tentativa de suborno. Falta grave e processo por corrupção ativa.`, fx: { falta: 'grave', corrupcao: true }, entregou: true, preco }; }
  g.rel -= 5; return { msg: `${g.nome} disse que não mexe com isso. Pelo menos não fez relatório.`, fx: {}, preco };
}
/** Conversa com o agente (sem pedir nada): melhora a relação e mostra o jeito dele. */
export function conversarGuarda(cv: Convivio, gid: string, mes: number): Result {
  const g = cv.guardas.find(x => x.id === gid); if (!g) return { msg: '', fx: {}, erro: 'Não achou' };
  if (g.ultimo === mes) return { msg: '', fx: {}, erro: `Já falou com ${g.nome} esse mês` };
  g.ultimo = mes; g.conhece = 2; g.rel = Math.min(100, g.rel + DADOS.guardas.conversa_rel);
  return { msg: `Trocou umas palavras com ${g.nome} na grade. ${GT[g.traco].d}`, fx: {} };
}

/** Vira o mês: presos cumprem pena, alguns saem (e chega gente nova), a relação esfria um pouco. */
export function mesConvivio(cv: Convivio, ctx: Ctx, rnd: Rnd = Math.random): { sairam: Preso[]; chegaram: Preso[] } {
  const sairam: Preso[] = [], chegaram: Preso[] = [];
  for (const p of [...cv.presos]) {
    p.cumprido++;
    if (p.rel > 10) p.rel -= 1; else if (p.rel < -10 && !temRixa(p)) p.rel += 1;
    if (!p.doBonde && (p.cumprido >= p.pena || rnd() < 0.03)) {
      sairam.push(p); const novo = gerarPreso(`p${cv.seq++}`, ctx, p.naCela, rnd); cv.presos[cv.presos.indexOf(p)] = novo; vulgoUnico(cv, novo, rnd); chegaram.push(novo);
    }
  }
  return { sairam, chegaram };
}

/** Sorteia um evento de cela com os colegas de cela (texto com os nomes já trocados). */
export function eventoDeCela(cv: Convivio, rnd: Rnd = Math.random): { ev: (typeof DADOS.eventos_cela)[number]; a: Preso; b: Preso } | null {
  const cela = cv.presos.filter(p => p.naCela && !(p.isolado && p.isolado > 0)); if (cela.length < 2) return null;
  const ev = pick(DADOS.eventos_cela, rnd); const a = pick(cela, rnd); const b = pick(cela.filter(x => x !== a), rnd);
  return { ev, a, b };
}
/** Troca {a} e {b} pelos vulgos. */
export const preencher = (t: string, a?: Preso, b?: Preso) => t.replace(/\{a\}/g, a?.vulgo || '').replace(/\{b\}/g, b?.vulgo || '');

/** Quem tem rixa contigo arma pra cima neste mês? Proteção de chapa e respeito alto diminuem. */
export function rixaDoMes(cv: Convivio, prep: number, mes: number, rnd: Rnd = Math.random): Preso | null {
  const rivais = cv.presos.filter(p => temRixa(p) && !(p.isolado && p.isolado > mes)); if (!rivais.length) return null;
  const R = DADOS.rixa; const protegido = cv.presos.some(p => (p.protege || 0) > mes);
  const ch = Math.max(0.03, R.chance - (protegido ? R.protecao_reduz : 0) - prep * R.prep_reduz);
  return rnd() < ch ? pick(rivais, rnd) : null;
}
