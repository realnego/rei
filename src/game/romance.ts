/**
 * Romance aprofundado: compatibilidade, admiração, atração, intimidade emocional, confiança,
 * satisfação, ressentimento, companheirismo, segurança e projetos em comum. Cada pessoa tem
 * necessidades próprias; presente não apaga traição, mentira ou anos de ausência; fases que vão e
 * voltam ao longo de décadas. O "amor" antigo do jogo passa a ser calculado daqui.
 * Dados em data/romance.json. Puro: sorteio injetado.
 * Design: prompt "Gerações 2.0", partes 6, 7 e 24.
 */
import R from '../../data/romance.json';
import RI from '../../data/romance_interacoes.json';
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

// ---------- intimidade do casal: atributos novos, interações e "Clima a dois" ----------
// Expansão romântica: desejo, química, intimidade, saudade e carinho, cada um com vida própria (um casal
// pode se amar muito e estar numa fase de pouca intimidade). "Clima a dois" só entre adultos e sempre
// com consentimento: quem tá contigo pode não estar no clima, e isso é respeitado. Momento íntimo é
// sempre fora de cena. Dados em data/romance_interacoes.json.
/** Os atributos novos (ficam no mesmo objeto do romance; saves antigos ganham na primeira leitura). */
export interface Clima { desejo: number; quimica: number; intim: number; saudade: number; carinho: number }
export interface Interacao { id: string; nome: string; icone: string; cat: 'romance' | 'clima'; nivel?: number; amor?: string; custo?: number; req?: string[]; intimo?: boolean; efeitos: Record<string, number>; falas: string[]; recusa?: string[] }
const D = RI as unknown as {
  atributos: Record<string, { nome: string; icone: string }>; apelidos: string[]; interacoes: Interacao[];
  aceitar: { base: number; desejo: number; quimica: number; conf: number; humor: number; ress: number; nivel: number; fase_ruim: number; minimo: number; maximo: number; fases_ruins: string[] };
  mes: { desejo_alvo_atracao: number; desejo_alvo_quimica: number; desejo_volta: number; intim_cai: number; intim_cai_rotina: number; carinho_cai: number; saudade_sobe_longe: number; saudade_sobe_sem_atencao: number; saudade_cai_junto: number; quimica_volta: number; convite_chance: number; convite_desejo_min: number };
  saudade_bonus: { min: number; mult: number; gasta: number };
  transicao: { durante: string[]; depois: string[] }; convite: { titulo: string; falas: string[]; aceitar: string; recusar: string; recusou: string[] };
};
export const INTERACOES = D.interacoes, ATRIBUTOS_CASAL = D.atributos, APELIDOS = D.apelidos, TRANSICAO = D.transicao, CONVITE = D.convite, CLIMA_MES = D.mes;
export const interacao = (id: string) => D.interacoes.find(i => i.id === id);
type RomanceClima = Romance & Partial<Clima>;

/** Garante os atributos novos num romance de save antigo, partindo do que o casal já tem. */
export function garantirClima(r: RomanceClima): Romance & Clima {
  if (r.desejo == null) r.desejo = cl(r.atracao * 0.8);
  if (r.quimica == null) r.quimica = cl((r.compat + r.atracao) / 2);
  if (r.intim == null) r.intim = cl(r.intimEmoc * 0.7 + 10);
  if (r.saudade == null) r.saudade = 0;
  if (r.carinho == null) r.carinho = cl(40 + amor(r) * 0.3);
  return r as Romance & Clima;
}
/** Os dois são adultos? "Clima a dois" só existe assim. */
export const adultos = (...idades: (number | undefined | null)[]) => idades.length > 0 && idades.every(i => i != null && i >= 18);
/** A interação está liberada pra esse casal? (adultos pro Clima; morar junto, casados ou tempo de namoro quando pede) */
export function liberada(i: Interacao, c: { idades: (number | undefined)[]; mora: boolean; casados: boolean; meses: number }): boolean {
  if (i.cat === 'clima' && !adultos(...c.idades)) return false;
  for (const q of i.req ?? []) { if (q === 'mora' && !(c.mora || c.casados)) return false; if (q === 'casados' && !c.casados) return false; if (q === 'tempo' && c.meses < 3) return false; }
  return true;
}
/**
 * Chance de quem tá contigo topar uma interação do Clima a dois: desejo, química, confiança e humor
 * ajudam; mágoa e fase ruim atrapalham; quanto mais clima a interação pede (nivel), mais difícil.
 */
export function chanceAceitar(r: Romance & Clima, i: Interacao, humor = 50): number {
  const A = D.aceitar; let p = A.base + r.desejo * A.desejo + r.quimica * A.quimica + r.conf * A.conf + (humor - 50) * A.humor + r.ress * A.ress + ((i.nivel ?? 1) - 1) * A.nivel;
  if (A.fases_ruins.includes(r.fase)) p += A.fase_ruim;
  return Math.max(A.minimo, Math.min(A.maximo, p));
}
/** Faz a interação (já aceita): mexe nos atributos, rende mais se bate com a linguagem de amor e com saudade, menos se repetida. */
export function interagir(r: RomanceClima, q: Psique | undefined, id: string, mes: number): { mult: number; fx: Record<string, number> } {
  const i = interacao(id); if (!i) return { mult: 0, fx: {} }; const rc = garantirClima(r);
  const L = (rc.usos[id] || []).filter(m => mes - m < 6); rc.usos[id] = [...L, mes];
  const rep = [1, 0.7, 0.45, 0.25, 0.1, 0][Math.min(L.length, 5)], casa = q && i.amor === q.amor ? 1.5 : 1, sb = D.saudade_bonus, saud = rc.saudade >= sb.min ? sb.mult : 1;
  const mult = rep * casa * saud, fx: Record<string, number> = {};
  for (const [k, v] of Object.entries(i.efeitos)) { if (typeof (rc as unknown as Record<string, number>)[k] !== 'number') continue; const d = v > 0 ? v * mult : v; (rc as unknown as Record<string, number>)[k] = cl((rc as unknown as Record<string, number>)[k] + d); fx[k] = d; }
  rc.saudade = cl(rc.saudade - sb.gasta); rc.ress = Math.max(rc.ress, pisoRess(rc, mes));
  return { mult, fx };
}
/**
 * O mês dos atributos novos: o desejo volta pro natural do casal (atração e química), intimidade e
 * carinho esfriam sem momentos juntos (mais na rotina), saudade sobe longe (cadeia, sem atenção) e cai junto.
 */
export function mesClima(r: RomanceClima, c: { junto: boolean; atencao: boolean; preso: boolean }): void {
  const M = D.mes, rc = garantirClima(r), alvo = rc.atracao * M.desejo_alvo_atracao + rc.quimica * M.desejo_alvo_quimica;
  rc.desejo = cl(rc.desejo + (alvo - rc.desejo) * M.desejo_volta);
  rc.intim = cl(rc.intim - (rc.fase === 'rotina' || rc.fase === 'afastamento' ? M.intim_cai_rotina : M.intim_cai));
  rc.carinho = cl(rc.carinho - M.carinho_cai);
  rc.saudade = cl(c.preso || !c.junto ? rc.saudade + M.saudade_sobe_longe : !c.atencao ? rc.saudade + M.saudade_sobe_sem_atencao : rc.saudade - M.saudade_cai_junto);
  rc.quimica = cl(rc.quimica + ((rc.compat + rc.atracao) / 2 - rc.quimica) * M.quimica_volta);
}
/** Troca as marcas das falas: {nome}, {o} (gênero de quem tá contigo), {eu} (do jogador), {apelido}. */
export function fala(t: string, c: { nome: string; gPar: string; gEu: string; apelido?: string }): string {
  return t.replace(/\{nome\}/g, c.nome).replace(/\{apelido\}/g, (c.apelido ?? 'amor').replace(/\{o\}/g, c.gPar === 'f' ? 'a' : 'o')).replace(/\{o\}/g, c.gPar === 'f' ? 'a' : 'o').replace(/\{eu\}/g, c.gEu === 'f' ? 'a' : 'o');
}
