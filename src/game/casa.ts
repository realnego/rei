/**
 * Casa por dentro (lote 05, parte 7): móveis e eletrodomésticos com qualidade, estado, desgaste e conserto;
 * reformas progressivas que ficam no imóvel; conforto que mexe no humor; e eventos domésticos do mês.
 * Puro: o jogo injeta o sorteio e a situação do mês. Dados em data/casa_moveis.json.
 */
import D from '../../data/casa_moveis.json';

type Rnd = () => number;
export const CASA = D;
export type ItemK = keyof typeof D.itens;
export type ReformaK = keyof typeof D.reformas;

/** Um móvel ou eletrodoméstico da casa. `q` qualidade 1–3, `e` estado 0–100, `m` mês da compra. */
export interface Movel { k: string; q: number; e: number; m: number }
/** O que fica no save: móveis (vão na mudança) e reformas (ficam no imóvel `h`). */
export interface Casa { v: 1; mv: Movel[]; ref: Record<string, number>; h: number }
/** O que o jogo informa no mês. `hp` é o conforto de base do imóvel, `alugada` se não é própria. */
export interface CtxCasa { mes: number; casa: number; hp: number; alugada: boolean; chuva: boolean }
/** Resultado do mês da casa. */
export interface MesCasa { humor: number; saude: number; grana: number; eventos: string[]; quebrou: string[] }

const IT = D.itens as Record<string, { n: string; ic: string; comodo: string; preco: number; conf: number; saude?: number; conta?: number; vida: number; refresca?: boolean; gas?: boolean; mesa?: boolean }>;
const QL = D.qualidades as Record<string, { n: string; preco: number; util: number; vida: number; conta: number }>;
const RF = D.reformas as Record<string, { n: string; ic: string; alugada: boolean; conf: number; conta?: number; niveis: { n: string; c: number }[] }>;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Casa nova (ou de save antigo): o básico de quem mora com a família, meio usado. Sem sorteio. */
export function novaCasa(mes: number, casa: number): Casa {
  return { v: 1, mv: D.kit_inicial.map(k => ({ k, q: 1, e: D.estado_inicial, m: mes })), ref: {}, h: casa };
}
/** Garante o formato e zera as reformas quando o imóvel mudou (os móveis vão junto). */
export function ajustarCasa(c: Casa | undefined, mes: number, casa: number): Casa {
  if (!c || c.v !== 1 || !Array.isArray(c.mv)) return novaCasa(mes, casa);
  if (c.h !== casa) { c.ref = {}; c.h = casa; }
  return c;
}

export const item = (k: string) => IT[k];
export const qualidade = (q: number) => QL[String(q)];
export const reforma = (k: string) => RF[k];
/** Funciona? Quebrado (estado 0) não conta pra nada. */
export const funciona = (m: Movel) => m.e > 0;
/** Preço de compra de um item numa qualidade, em reais de base. */
export const precoItem = (k: string, q: number) => Math.round(IT[k].preco * QL[String(q)].preco);
/** Preço do conserto: parte do preço do item, maior quanto mais gasto. */
export const precoConserto = (m: Movel) => Math.round(precoItem(m.k, m.q) * D.conserto.pct_preco * (m.e <= 0 ? 1.4 : 1));
/** Quanto se apura vendendo usado. */
export const precoVenda = (m: Movel) => Math.round(precoItem(m.k, m.q) * D.venda_pct * (m.e / 100));
/** Pode fazer essa reforma aqui? Alugada só aceita as leves. */
export const podeReformar = (k: string, alugada: boolean) => !alugada || RF[k].alugada;
/** Próximo nível de uma reforma (ou null no máximo). */
export function proximaReforma(c: Casa, k: string): { nivel: number; n: string; c: number } | null {
  const n = (c.ref[k] ?? 0) + 1; const L = RF[k].niveis[n]; return L ? { nivel: n, n: L.n, c: L.c } : null;
}

/** Conforto 0–100: base do imóvel + móveis que funcionam (pela qualidade e estado) + reformas. */
export function conforto(c: Casa, hp: number): number {
  let v = hp * D.conforto.por_hp; const vistos = new Set<string>();
  for (const m of c.mv) { if (!funciona(m) || vistos.has(m.k) || !IT[m.k]) continue; vistos.add(m.k); v += IT[m.k].conf * QL[String(m.q)].util * (0.6 + 0.4 * m.e / 100); }
  for (const [k, n] of Object.entries(c.ref)) if (RF[k]) v += RF[k].conf * n;
  return Math.round(cl(v, 0, D.conforto.max));
}
/** Multiplicador da conta de luz: aparelhos gastam, LED economiza. 1 = conta normal da casa. */
export function fatorConta(c: Casa): number {
  let p = 0; const vistos = new Set<string>();
  for (const m of c.mv) { if (!funciona(m) || vistos.has(m.k) || !IT[m.k]) continue; vistos.add(m.k); p += (IT[m.k].conta ?? 0) * QL[String(m.q)].conta; }
  for (const [k, n] of Object.entries(c.ref)) p += (RF[k]?.conta ?? 0) * n;
  return Math.max(0.7, 1 + p / 100);
}
/** Humor do mês pelo conforto. */
export const humorDoConforto = (cf: number) => (D.conforto.humor.find(x => cf < x.ate) ?? D.conforto.humor[D.conforto.humor.length - 1]).v;
const tem = (c: Casa, f: (i: (typeof IT)[string]) => boolean | undefined) => c.mv.some(m => funciona(m) && IT[m.k] && f(IT[m.k]));

/** Confere a condição de um evento doméstico ("chuva&pintura<2", "calor&!refresca", "conforto>=70", "mesa"). */
export function condicao(se: string | undefined, c: Casa, k: CtxCasa, cf: number): boolean {
  if (!se) return true;
  return se.split('&').every(p => {
    const neg = p.startsWith('!'); const q = neg ? p.slice(1) : p; let v: boolean;
    const mm = /^(\w+)(>=|<=|<|>)(\d+)$/.exec(q);
    if (mm) { const a = mm[1] === 'conforto' ? cf : (c.ref[mm[1]] ?? 0), b = +mm[3]; v = mm[2] === '>=' ? a >= b : mm[2] === '<=' ? a <= b : mm[2] === '<' ? a < b : a > b; }
    else if (q === 'chuva') v = k.chuva; else if (q === 'calor') v = D.meses_calor.includes(((k.mes % 12) + 12) % 12);
    else v = tem(c, i => !!(i as Record<string, unknown>)[q]);
    return neg ? !v : v;
  });
}

/**
 * Vira o mês da casa: gasta os móveis (quebra pode acontecer abaixo do limite), aplica saúde dos que funcionam,
 * o humor do conforto e no máximo um evento doméstico.
 */
export function mesCasa(c: Casa, k: CtxCasa, rnd: Rnd = Math.random): MesCasa {
  const out: MesCasa = { humor: 0, saude: 0, grana: 0, eventos: [], quebrou: [] }; const W = D.desgaste;
  for (const m of c.mv) {
    const I = IT[m.k]; if (!I || !funciona(m)) continue;
    const gasto = (100 / (I.vida * QL[String(m.q)].vida)) * (1 - W.variacao + 2 * W.variacao * rnd());
    m.e = Math.max(0, Math.round((m.e - gasto) * 10) / 10);
    if (m.e > 0 && m.e < W.quebra_abaixo && rnd() < W.chance_quebra) m.e = 0;
    if (m.e <= 0) { m.e = 0; out.quebrou.push(m.k); }
  }
  const vistos = new Set<string>();
  for (const m of c.mv) if (funciona(m) && IT[m.k] && !vistos.has(m.k)) { vistos.add(m.k); out.saude += IT[m.k].saude ?? 0; }
  out.saude = Math.min(out.saude, 3);
  const cf = conforto(c, k.hp); out.humor += humorDoConforto(cf);
  for (const E of D.eventos as { k: string; chance: number; se?: string; humor?: number; saude?: number; grana?: number; t: string }[]) {
    if (out.eventos.length >= D.max_eventos_mes) break;
    if (!condicao(E.se, c, k, cf) || rnd() >= E.chance) continue;
    out.humor += E.humor ?? 0; out.saude += E.saude ?? 0; out.grana += E.grana ?? 0; out.eventos.push(E.t);
  }
  return out;
}

/** Compra (ou troca) um item: o antigo do mesmo tipo sai. Devolve o valor de revenda do antigo. */
export function comprar(c: Casa, k: string, q: number, mes: number): number {
  const i = c.mv.findIndex(m => m.k === k); let volta = 0;
  if (i >= 0) { volta = precoVenda(c.mv[i]); c.mv.splice(i, 1); }
  c.mv.push({ k, q, e: 100, m: mes }); return volta;
}
/** Conserta: volta pra um estado bom (não fica novo). */
export function consertar(c: Casa, k: string): boolean { const m = c.mv.find(x => x.k === k); if (!m || m.e >= D.conserto.volta_a) return false; m.e = D.conserto.volta_a; return true; }
/** Vende o item usado. Devolve quanto apurou. */
export function vender(c: Casa, k: string): number { const i = c.mv.findIndex(m => m.k === k); if (i < 0) return 0; const v = precoVenda(c.mv[i]); c.mv.splice(i, 1); return v; }
/** Sobe uma reforma de nível (se der). */
export function reformar(c: Casa, k: string, alugada: boolean): boolean {
  if (!RF[k] || !podeReformar(k, alugada) || !proximaReforma(c, k)) return false; c.ref[k] = (c.ref[k] ?? 0) + 1; return true;
}
