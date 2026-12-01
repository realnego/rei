/**
 * Romance aprofundado: compatibilidade, admiração, atração, intimidade emocional, confiança,
 * satisfação, ressentimento, companheirismo, segurança e projetos em comum. Cada pessoa tem
 * necessidades próprias; presente não apaga traição, mentira ou anos de ausência; fases que vão e
 * voltam ao longo de décadas. O "amor" antigo do jogo passa a ser calculado daqui.
 * Dados em data/romance.json. Puro: sorteio injetado.
 * Design: prompt "Gerações 2.0", partes 6, 7 e 24.
 */
import R from '../../data/romance.json';
import type { Psique } from './gente';

type Rnd = () => number;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const ROM = R;

/** Estado de um relacionamento (fica guardado no parceiro). */
export interface Romance {
  compat: number; admir: number; atracao: number; intimEmoc: number; conf: number; satisf: number; ress: number; compan: number; seguranca: number; projetos: number;
  fase: string; desde: number; faseDesde: number; ofensas: { tipo: string; m: number }[]; usos: Record<string, number[]>; v: 1;
}
/** Começa um romance (do zero ou a partir do amor/confiança antigos). */
export function iniciar(mes: number, compat: number, o: { amor?: number; conf?: number; fase?: string } = {}): Romance {
  const a = o.amor ?? 40;
  return { v: 1, compat, admir: 40 + a * 0.3, atracao: 45 + a * 0.35, intimEmoc: a * 0.6, conf: o.conf ?? 50, satisf: 40 + a * 0.4, ress: 0, compan: a * 0.5, seguranca: 40, projetos: a * 0.3, fase: o.fase || (a >= 70 ? 'estabilidade' : a >= 45 ? 'conhecimento' : 'paixao'), desde: mes, faseDesde: mes, ofensas: [], usos: {} };
}
/** O "amor" de 0 a 100 que o resto do jogo entende. */
export const amor = (r: Romance) => Math.round(cl(r.satisf * 0.3 + r.intimEmoc * 0.2 + r.atracao * 0.15 + r.admir * 0.15 + r.compan * 0.1 + r.compat * 0.1 - r.ress * 0.45));
/** O piso de ressentimento que as ofensas graves ainda deixam (cai devagar por ano). */
export function pisoRess(r: Romance, mes: number): number {
  const O = R.ofensas as unknown as Record<string, [number, number]>;
  return Math.max(0, ...r.ofensas.map(o => { const [p, ano] = O[o.tipo] || [10, 10]; return p - ((mes - o.m) / 12) * ano; }));
}
/** Uma ofensa grave (traição, agressão, mentira, ausência, prisão, crime escondido). */
export function ofender(r: Romance, tipo: string, mes: number): void {
  r.ofensas.push({ tipo, m: mes }); if (r.ofensas.length > 10) r.ofensas.shift();
  r.ress = Math.max(r.ress, pisoRess(r, mes)); r.conf = cl(r.conf - (tipo === 'traicao' ? 40 : tipo === 'agressao' ? 50 : 20)); r.seguranca = cl(r.seguranca - 15); r.admir = cl(r.admir - 10);
}
/** Uma ação do casal. Rende mais se bate com a necessidade, menos se repetida; não fura o piso de mágoa. */
export function agir(r: Romance, q: Psique | undefined, acao: string, mes: number): { mult: number; fx: Record<string, number> } {
  const A = (R.acoes as Record<string, Record<string, number | string>>)[acao]; if (!A) return { mult: 0, fx: {} };
  const L = (r.usos[acao] || []).filter(m => mes - m < 6); r.usos[acao] = [...L, mes]; const rep = [1, 0.7, 0.45, 0.25, 0.1, 0][Math.min(L.length, 5)];
  const casa = q && A.amor === q.amor ? 1.5 : 1; const mult = rep * casa; const fx: Record<string, number> = {};
  for (const [k, v] of Object.entries(A)) { if (k === 'amor' || typeof v !== 'number') continue; const d = v > 0 ? v * mult : v; (r as unknown as Record<string, number>)[k] = cl((r as unknown as Record<string, number>)[k] + d); fx[k] = d; }
  r.ress = Math.max(r.ress, pisoRess(r, mes));
  return { mult, fx };
}
/** Mexe direto nas dimensões (eventos de convivência). */
export function mexerRom(r: Romance, fx: Record<string, number>, mes: number): void { for (const [k, v] of Object.entries(fx)) if (k in r && typeof (r as unknown as Record<string, number>)[k] === 'number') (r as unknown as Record<string, number>)[k] = cl((r as unknown as Record<string, number>)[k] + v); r.ress = Math.max(r.ress, pisoRess(r, mes)); }

/** O que pesa pra essa pessoa num mês (necessidades). */
export function necessidades(q: Psique): string[] { const N = [q.amor]; if (q.valores.includes('estabilidade') || q.valores.includes('lei')) N.push('estabilidade'); if (q.valores.includes('familia')) N.push('familia'); if (q.valores.includes('fe')) N.push('fe'); if (q.valores.includes('liberdade') || q.apego === 'evitativo') N.push('liberdade'); return [...new Set(N)]; }

/** O mês do casal: atenção, estabilidade, crime, cadeia; fases mudam. Devolve a mudança de fase (ou null). */
export function mesRomance(r: Romance, q: Psique | undefined, c: { mes: number; atencao: boolean; preso: boolean; crime: number; aversao: number; casados: boolean; trampo: boolean }, rnd: Rnd = Math.random): { de: string; para: string } | null {
  const N = q ? necessidades(q) : ['tempo'];
  r.satisf = cl(r.satisf + (c.atencao ? 0.8 : N.includes('tempo') ? -3 : -1.5) - (c.preso ? 2 : 0));
  r.intimEmoc = cl(r.intimEmoc + (c.atencao ? 0.3 : -1));
  if (N.includes('estabilidade')) r.seguranca = cl(r.seguranca + (c.trampo && c.crime < 30 ? 0.6 : -1.2));
  if (c.crime > 40) { r.seguranca = cl(r.seguranca - (c.aversao / 100) * 1.5); r.admir = cl(r.admir - (c.aversao > 60 ? 0.6 : 0)); }
  r.atracao = cl(r.atracao + (50 - r.atracao) * 0.01 - (c.mes - r.desde > 120 ? 0.05 : 0));
  r.ress = cl(Math.max(pisoRess(r, c.mes), r.ress - 0.8));
  const anos = (c.mes - r.desde) / 12; const t = c.mes - r.faseDesde; const de = r.fase; let para = de;
  const ruim = r.satisf < 35 || r.ress > 50 || r.conf < 25;
  switch (de) {
    case 'interesse': case 'paquera': if (t >= 2) para = 'paixao'; break;
    case 'paixao': if (t >= 8) para = 'conhecimento'; break;
    case 'conhecimento': if (ruim) para = 'crise'; else if (t >= 12) para = 'estabilidade'; break;
    case 'estabilidade': if (ruim) para = 'crise'; else if (anos > 3 && r.satisf < 65 && rnd() < 0.05) para = 'rotina'; break;
    case 'rotina': if (ruim) para = 'crise'; else if (r.satisf > 72 && r.intimEmoc > 60) para = anos > 10 ? 'maturidade' : 'estabilidade'; else if (r.intimEmoc < 25 && t > 12) para = 'afastamento'; break;
    case 'crise': if (!ruim && t >= 2) para = 'reconciliacao'; else if (t > 10 && (r.satisf < 20 || r.ress > 70)) para = 'separacao'; break;
    case 'reconciliacao': if (ruim) para = 'crise'; else if (t >= 6) para = anos > 10 ? 'maturidade' : 'estabilidade'; break;
    case 'maturidade': if (ruim) para = 'crise'; break;
    case 'afastamento': if (r.intimEmoc > 45) para = 'reconciliacao'; else if (t > 18 || ruim) para = 'crise'; break;
  }
  if (para !== de) { r.fase = para; r.faseDesde = c.mes; return { de, para }; }
  return null;
}
export const nomeFase = (id: string) => (R.fases.find(f => f.id === id) || { n: id }).n;
