/**
 * Cadeia 2.0 — a vida: presos com rotina, objetivo, medo, dinheiro e memória; amizades e rixas entre eles;
 * agentes com humor e histórico; eventos com raridade, intervalo e consequência futura; histórias em capítulos;
 * falas; reencontro com ex-presos na rua. Dados em data/cadeia2.json, cadeia_eventos.json, cadeia_historias.json
 * e cadeia_falas.json. Puro: recebe o estado e o sorteio, devolve o que o jogo aplica.
 */
import C2 from '../../data/cadeia2.json';
import EV from '../../data/cadeia_eventos.json';
import HI from '../../data/cadeia_historias.json';
import FA from '../../data/cadeia_falas.json';
import type { Convivio, Preso, Guarda } from './presos';
import { registrar, type Prisao2 } from './cadeia2';

type Rnd = () => number;
type Obj = Record<string, unknown>;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const cl = (v: number, a = -100, b = 100) => Math.max(a, Math.min(b, v));
const N = C2.npc, AG = C2.agentes;

/** Campos extras de um preso com vida própria. */
export interface PresoVivo extends Preso { objetivo?: string; medo?: string; esperanca?: number; grana?: number; rotina?: string; mem?: { m: number; t: string }[]; doente?: number; amigo?: boolean; inimigo?: boolean; contato?: boolean; saiu?: number; morto?: boolean }
/** Campos extras de um agente. */
export interface GuardaVivo extends Guarda { idade?: number; historico?: string; humor?: string; fama?: string; mem?: { m: number; t: string }[] }
/** Um visitante possível (família, parceira). */
export interface Visitante { id: string; n: string; rel: number; parceira?: boolean }
/** O que o motor precisa saber do jogo neste mês. */
export interface Ctx {
  mes: number; meses: number; regime: string; side: string | null; posOrdem: number; libera: (a: string) => boolean; psi: Record<string, number>;
  familia: boolean; parceira: boolean; medio: boolean; itens: Record<string, number>; coletivos: string[]; cel: boolean; irmao: boolean;
  podeFrente: boolean; visitantes: Visitante[]; atividades: string[]; prep: number; comport: number; saude: number; modMente: number; unidade: string; grana: number;
}
/** Um evento ou capítulo sorteado, com quem tá envolvido. */
export interface Instancia { tipo: 'ev' | 'cap'; id: string; cap?: string; a?: string; g?: string; v?: string; t: string; txt: string; op: Obj[] }
/** Resultado de uma escolha. `fx` vai pro aplicador da cadeia (src/game/cadeia.ts); `extra` o jogo trata. */
export interface Resultado { msg: string; fx: Obj; extra: Obj; luta?: { a: string }; fuga?: number }

export const EVENTOS = EV.eventos as unknown as (Obj & { id: string; t: string; txt: string; raridade?: string; intervalo?: number; so_futuro?: boolean; req: Obj; op: Obj[] })[];
export const HISTORIAS = HI.historias as unknown as (Obj & { id: string; n: string; npc?: Obj; agente?: Obj; caps: Record<string, { t: string; txt: string; op: Obj[] }>; rua?: Obj })[];
const ORDEM_POS = ['novato', 'conhecido', 'respeitado', 'referencia', 'frente'];

/* ---------------- presos e agentes com vida ---------------- */
/** Dá objetivo, medo, dinheiro, rotina e memória pra um preso (serve pra save antigo). */
export function enriquecer(x: PresoVivo, rnd: Rnd = Math.random): PresoVivo {
  x.objetivo ??= pick(N.objetivos, rnd); x.medo ??= pick(N.medos, rnd); x.esperanca ??= 30 + Math.floor(rnd() * 50);
  x.grana ??= Math.floor(rnd() * 4); x.mem ??= [];
  x.rotina ??= pick((N.rotina_por_traco as Record<string, string[]>)[x.traco] || ['ocio'], rnd);
  return x;
}
/** Dá idade, histórico, humor e fama pra um agente. */
export function enriquecerGuarda(g: GuardaVivo, rnd: Rnd = Math.random): GuardaVivo {
  g.idade ??= 26 + Math.floor(rnd() * 30); g.historico ??= pick(AG.historicos, rnd); g.humor ??= pick(AG.humores, rnd);
  g.fama ??= (AG.fama as Record<string, string>)[g.traco] || 'na dele'; g.mem ??= []; return g;
}
/** Guarda uma lembrança no preso (ou agente). */
export function lembrar(x: { mem?: { m: number; t: string }[] }, mes: number, t: string): void { (x.mem ??= []).unshift({ m: mes, t }); x.mem.length = Math.min(x.mem.length, N.memoria_max); }
/** O que o preso vai revelando com a convivência. */
export const revela = (x: PresoVivo) => ({ crime: x.conhece >= 1 || !!x.doBonde, jeito: x.conhece >= 2 || !!x.doBonde, objetivo: x.conhece >= 3, medo: x.conhece >= 4 });

/** Uma fala do preso, conforme o jeito e o momento. */
export function falaDe(x: PresoVivo, rnd: Rnd = Math.random): string {
  if (x.rel < -20 || (x.esperanca ?? 50) < 20) return pick(FA.presos_mal, rnd);
  return pick((FA.presos as Record<string, string[]>)[x.traco] || FA.presos.tranquilo, rnd);
}
/** Uma fala do agente. */
export const falaGuarda = (g: GuardaVivo, rnd: Rnd = Math.random) => pick((FA.agentes as Record<string, string[]>)[g.traco] || FA.agentes.tranquilo, rnd);

/** A vida dos presos no mês: rotina, doença, visita, progressão, amizades e rixas entre eles. Devolve as fofocas. */
export function vidaMes(cv: Convivio & { par?: Record<string, number> }, mes: number, rnd: Rnd = Math.random): { fofocas: string[]; progrediram: PresoVivo[] } {
  const fofocas: string[] = [], progrediram: PresoVivo[] = []; const P = cv.presos as PresoVivo[]; cv.par ??= {};
  for (const x of P) {
    enriquecer(x, rnd);
    if (x.doente && x.doente <= mes) x.doente = 0;
    if (!x.doente && rnd() < N.chance_doenca) { x.doente = mes + 2; fofocas.push(`${x.vulgo} caiu doente e foi pra enfermaria.`); }
    if (rnd() < N.chance_visita * (x.grana! + 1) / 3) { x.esperanca = cl((x.esperanca ?? 50) + 4, 0, 100); if (x.grana! < 3 && rnd() < 0.2) x.grana!++; }
    else x.esperanca = cl((x.esperanca ?? 50) - 1, 0, 100);
    if (!x.doBonde && rnd() < N.chance_progride && x.cumprido > x.pena * 0.3) progrediram.push(x);
  }
  if (P.length >= 2 && rnd() < N.chance_par) {
    const a = pick(P, rnd), b = pick(P.filter(y => y !== a), rnd); const k = [a.id, b.id].sort().join('|');
    const briga = (a.traco === 'brabo' || a.traco === 'doido' || b.traco === 'brabo') ? 0.6 : a.faccao && b.faccao && a.faccao !== b.faccao ? 0.55 : 0.3;
    const ruim = rnd() < briga; cv.par[k] = cl((cv.par[k] || 0) + (ruim ? -20 : 15));
    fofocas.push(pick(ruim ? N.par_rixa : N.par_amizade, rnd).replace('{a}', a.vulgo).replace('{b}', b.vulgo));
    lembrar(a, mes, ruim ? `brigou com ${b.vulgo}` : `ficou parceiro de ${b.vulgo}`);
  }
  return { fofocas, progrediram };
}
/** Os agentes no mês: humor muda; às vezes um é transferido e chega outro. */
export function agentesMes(cv: Convivio, rnd: Rnd = Math.random, forcar = false): { saiu?: GuardaVivo; chegou?: GuardaVivo } {
  (cv.guardas as GuardaVivo[]).forEach(g => { enriquecerGuarda(g, rnd); g.humor = pick(AG.humores, rnd); });
  if (!forcar && rnd() >= AG.chance_troca) return {};
  const i = Math.floor(rnd() * cv.guardas.length); const saiu = cv.guardas[i] as GuardaVivo;
  const tracos = Object.keys(AG.fama); const nomes = ['Agente Amaral', 'Agente Lúcia', 'Agente Josué', 'Agente Teles', 'Agente Marta', 'Agente Severo', 'Agente Ivan', 'Agente Neide'].filter(n => !cv.guardas.some(g => g.nome === n));
  const chegou = enriquecerGuarda({ id: `g${Date.now() % 1e6}${i}`, nome: pick(nomes, rnd), traco: pick(tracos, rnd), rel: 0, conhece: 0 }, rnd);
  cv.guardas[i] = chegou; return { saiu, chegou };
}

/* ---------------- eventos ---------------- */
function npcCabe(x: PresoVivo, r: Obj, ctx: Ctx): boolean {
  if (r.naCela && !x.naCela) return false; if (r.tracos && !(r.tracos as string[]).includes(x.traco)) return false;
  if (r.rel_min != null && x.rel < (r.rel_min as number)) return false; if (r.pobre && (x.grana ?? 2) > 1) return false;
  if (r.cumprido_quase && x.cumprido < x.pena * 0.7) return false;
  if (r.faccao_rival && !(x.faccao && ctx.side && x.faccao !== ctx.side)) return false;
  if (x.isolado && x.isolado > ctx.mes) return false; if (x.morto) return false;
  return true;
}
/** Os requisitos do evento batem? Devolve quem tá envolvido, ou null. */
export function encaixa(req: Obj, cv: Convivio, ctx: Ctx, rnd: Rnd): { a?: PresoVivo; g?: GuardaVivo; v?: Visitante } | null {
  if (req.regime && !(req.regime as string[]).includes(ctx.regime)) return null;
  if (req.pos_min && ctx.posOrdem < ORDEM_POS.indexOf(req.pos_min as string)) return null;
  if (req.libera && !ctx.libera(req.libera as string)) return null;
  if (req.mes_do_ano != null && ctx.mes % 12 !== req.mes_do_ano) return null;
  if (req.meses_min != null && ctx.meses < (req.meses_min as number)) return null;
  if (req.meses_max != null && ctx.meses > (req.meses_max as number)) return null;
  if (req.coletivo && !ctx.coletivos.includes(req.coletivo as string)) return null;
  if (req.side && !ctx.side) return null; if (req.parceira && !ctx.parceira) return null; if (req.sem_parceira && ctx.parceira) return null;
  if (req.familia && !ctx.familia) return null; if (req.medio && !ctx.medio) return null; if (req.nao_irmao && ctx.irmao) return null;
  if (req.pode_frente && !ctx.podeFrente) return null; if (req.atividade && !ctx.atividades.includes(req.atividade as string)) return null;
  if (req.rixa && !cv.presos.some(x => x.rel <= -40)) return null;
  for (const [k, v] of Object.entries((req.itens || {}) as Record<string, number>)) if ((ctx.itens[k] || 0) < v) return null;
  for (const [k, v] of Object.entries((req.psi || {}) as Record<string, number>)) { const [a, lim] = k.split('_'); const val = ctx.psi[a] ?? 50; if (lim === 'min' && val < v) return null; if (lim === 'max' && val > v) return null; }
  const out: { a?: PresoVivo; g?: GuardaVivo; v?: Visitante } = {};
  if (req.npc) { const ok = (cv.presos as PresoVivo[]).filter(x => npcCabe(x, req.npc as Obj, ctx)); if (!ok.length) return null; out.a = pick(ok, rnd); }
  else if (cv.presos.length) out.a = pick(cv.presos as PresoVivo[], rnd);
  if (req.agente) { const r = req.agente as Obj; const ok = (cv.guardas as GuardaVivo[]).filter(g => !r.tracos || (r.tracos as string[]).includes(g.traco)); if (!ok.length) return null; out.g = pick(ok, rnd); }
  else if (cv.guardas.length) out.g = pick(cv.guardas as GuardaVivo[], rnd);
  if (req.visitante) { const r = req.visitante as Obj; const ok = ctx.visitantes.filter(v => r.rel_max == null || v.rel <= (r.rel_max as number)); if (!ok.length) return null; out.v = pick(ok, rnd); }
  else if (ctx.visitantes.length) out.v = pick(ctx.visitantes, rnd);
  if (/\{v\}/.test(JSON.stringify(req)) && !out.v) return null;
  return out;
}
/** Troca os nomes no texto. */
export function preencher(t: string, w: { a?: PresoVivo; g?: GuardaVivo; v?: Visitante }, unidade: string): string {
  return t.replace(/\{a\}/g, w.a?.vulgo || 'um preso').replace(/\{g\}/g, w.g?.nome || 'o agente').replace(/\{v\}/g, w.v?.n || 'tua família').replace(/\{u\}/g, unidade);
}
/** Sorteia o evento do mês (respeita raridade, intervalo, os que já aconteceram e os requisitos). */
export function sortear(p: Prisao2 & { evCd?: Record<string, number>; evUnico?: Record<string, boolean> }, cv: Convivio, ctx: Ctx, rnd: Rnd = Math.random): Instancia | null {
  const W = EV.pesos as Record<string, number>; const ok: { e: (typeof EVENTOS)[number]; w: ReturnType<typeof encaixa> }[] = [];
  for (const e of EVENTOS) {
    if (e.so_futuro) continue; if (p.evUnico?.[e.id]) continue; if ((p.evCd?.[e.id] ?? -1) > ctx.mes) continue;
    const w = encaixa(e.req, cv, ctx, rnd); if (w) ok.push({ e, w });
  }
  if (!ok.length) return null;
  const tot = ok.reduce((s, x) => s + (W[x.e.raridade || 'comum'] || 1), 0); let r = rnd() * tot;
  for (const x of ok) { r -= W[x.e.raridade || 'comum'] || 1; if (r < 0) return instancia(x.e, x.w!, ctx); }
  return instancia(ok[0].e, ok[0].w!, ctx);
}
function instancia(e: (typeof EVENTOS)[number], w: { a?: PresoVivo; g?: GuardaVivo; v?: Visitante }, ctx: Ctx): Instancia {
  return { tipo: 'ev', id: e.id, a: w.a?.id, g: w.g?.id, v: w.v?.id, t: preencher(e.t, w, ctx.unidade), txt: preencher(e.txt, w, ctx.unidade), op: e.op };
}
/** Monta um evento agendado (consequência futura) com as mesmas pessoas. */
export function agendado(id: string, quem: { a?: string; g?: string; v?: string }, cv: Convivio, ctx: Ctx): Instancia | null {
  const e = EVENTOS.find(x => x.id === id); if (!e) return null;
  const a = cv.presos.find(x => x.id === quem.a) as PresoVivo | undefined; const g = cv.guardas.find(x => x.id === quem.g) as GuardaVivo | undefined; const v = ctx.visitantes.find(x => x.id === quem.v);
  if (quem.a && (!a || a.morto)) return null;   // quem tava na história não tá mais aqui: não acontece
  return { tipo: 'ev', id, a: a?.id, g: g?.id, v: v?.id, t: preencher(e.t, { a, g, v }, ctx.unidade), txt: preencher(e.txt, { a, g, v }, ctx.unidade), op: e.op };
}

/* ---------------- escolhas ---------------- */
const PSI = ['mente', 'esperanca', 'saudade', 'solidao', 'estresse', 'adaptacao'];
const EXTRA = ['solta_a', 'contato', 'luta_a', 'vira_frente', 'acalma_rixa', 'protecao', 'troca_agente', 'transfere', 'revisa_pena', 'vende_artesanato', 'carta', 'noticia', 'noticia_ruim', 'fim_relacao', 'corrupcao', 'divida_npc', 'morre_a', 'certificado', 'irmao_x'];
/** Chance de uma opção dar certo. */
export function chanceDe(c: Obj, ctx: Ctx, relV = 0): number {
  const n = (k: string) => (c[k] as number) || 0;
  return Math.max(0.03, Math.min(0.97, n('base') + n('prep') * ctx.prep + n('comport') * ctx.comport + n('saude') * ctx.saude + n('rel_v') * relV + ctx.modMente));
}
/** Resolve uma opção de evento ou capítulo: sorteia, aplica no preso/agente/fama/mente e devolve o resto pro jogo. */
export function escolher(p: Prisao2 & { psi?: Record<string, number>; agenda?: Obj[]; hist?: Record<string, Obj> }, cv: Convivio, inst: Instancia, idx: number, ctx: Ctx, rnd: Rnd = Math.random): Resultado {
  let op = { ...(inst.op[idx] || {}) } as Obj; const a = cv.presos.find(x => x.id === inst.a) as PresoVivo | undefined; const g = cv.guardas.find(x => x.id === inst.g) as GuardaVivo | undefined;
  const v = ctx.visitantes.find(x => x.id === inst.v);
  // "se": o resultado muda conforme o jeito do preso ou a relação
  for (const s of (op.se as Obj[]) || []) if ((!s.traco || s.traco === a?.traco) && (s.rel_min == null || (a && a.rel >= (s.rel_min as number)))) op = { ...op, ...s };
  const out: Resultado = { msg: '', fx: {}, extra: {} };
  const junta = (b: Obj | undefined) => {
    if (!b) return;
    for (const [k, val] of Object.entries(b)) {
      if (k === 'fx') { junta(val as Obj); continue; }
      if (PSI.includes(k)) { const s = (p.psi ??= {} as never) as Record<string, number>; s[k] = Math.max(0, Math.min(100, (s[k] ?? 50) + (val as number))); continue; }
      if (k === 'rel_a' && a) { a.rel = cl(a.rel + (val as number)); continue; }
      if (k === 'rel_g' && g) { g.rel = cl(g.rel + (val as number)); continue; }
      if (k === 'rel_v') { out.extra.rel_v = ((out.extra.rel_v as number) || 0) + (val as number); out.extra.v = v?.id; continue; }
      if (k === 'ato') { registrar(p, val as string); continue; }
      if (k === 'mem' && a) { lembrar(a, ctx.mes, val as string); continue; }
      if (k === 'itens') { for (const [i, q] of Object.entries(val as Record<string, number>)) { const it = ((p.itens as Record<string, number>) ??= {}); it[i] = Math.max(0, (it[i] || 0) + q); } continue; }
      if (k === 'promessa') { const pr = val as Obj; (p.promessas ??= []).push({ id: `pr${ctx.mes}${idx}`, quem: v?.n || 'tua família', t: pr.t as string, ate: ctx.mes + (pr.meses as number) }); continue; }
      if (k === 'promessa_a' && a) { (p.promessas ??= []).push({ id: `pa${ctx.mes}`, npc: a.id, quem: a.vulgo, t: 'escrever a carta', ate: ctx.mes + 2 }); continue; }
      if (k === 'futuro') { const f = val as Obj; (p.agenda ??= []).push({ m: ctx.mes + (f.meses as number), ev: f.evento, a: a?.id, g: g?.id, v: v?.id }); continue; }
      if (k === 'msg') { out.msg = val as string; continue; }
      if (k === 'custo') { out.fx.grana = ((out.fx.grana as number) || 0) - (val as number); continue; }
      if (k === 'fuga') { out.fuga = val as number; continue; }
      if (k === 'luta_a') { if (a) out.luta = { a: a.id }; continue; }
      if (k === 'amigo' && a) { a.amigo = true; continue; }
      if (k === 'inimigo' && a) { a.inimigo = true; a.rel = Math.min(a.rel, -40); continue; }
      if (k === 'contato' && a) { a.contato = true; continue; }
      if (k === 'irmao') { out.fx.irmao = true; continue; }
      if (EXTRA.includes(k)) { out.extra[k] = val; continue; }
      if (['t', 'se', 'chance', 'ok', 'falha', 'vai', 'em', 'fim', 'flag', 'req_itens', 'req_cel', 'solta_a'].includes(k)) continue;
      out.fx[k] = typeof val === 'number' && typeof out.fx[k] === 'number' ? (out.fx[k] as number) + val : val;
    }
    if (b.solta_a && a) out.extra.solta_a = a.id;
  };
  junta(op);
  let fluxo: Obj = op;
  if (op.chance) { const ok = rnd() < chanceDe(op.chance as Obj, ctx, v?.rel ?? 0); const r = (ok ? op.ok : op.falha) as Obj | undefined; junta(r); if (r) fluxo = { ...op, ...r }; out.extra.deu_certo = ok; }
  out.msg = preencher(out.msg || '', { a, g, v }, ctx.unidade);
  // a história anda
  if (inst.tipo === 'cap') {
    const h = (p.hist ??= {})[inst.id] as Obj;
    if (fluxo.fim) { h.fim = preencher(fluxo.fim as string, { a, g, v }, ctx.unidade); h.cap = null; out.extra.fim = h.fim; if (!out.msg) out.msg = h.fim as string; }
    else if (fluxo.vai) { const em = fluxo.em as number | number[]; h.cap = fluxo.vai; h.prox = ctx.mes + (Array.isArray(em) ? em[0] + Math.floor(rnd() * (em[1] - em[0] + 1)) : (em || 1)); }
    if (fluxo.flag) ((h.flags as string[]) ??= []).push(fluxo.flag as string);
  } else { const e = EVENTOS.find(x => x.id === inst.id); const q = p as unknown as { evCd?: Record<string, number>; evUnico?: Record<string, boolean> }; if (e) { (q.evCd ??= {})[e.id] = ctx.mes + (e.intervalo || 6); if (e.raridade === 'unico') (q.evUnico ??= {})[e.id] = true; } }
  return out;
}

/* ---------------- histórias encadeadas ---------------- */
/** Anda as histórias: devolve o capítulo do mês (se tiver) e fecha as que perderam o personagem. */
export function historiaMes(p: Prisao2 & { hist?: Record<string, Obj> }, cv: Convivio, ctx: Ctx, rnd: Rnd = Math.random): { inst: Instancia | null; fechadas: string[] } {
  const H = (p.hist ??= {}); const fechadas: string[] = [];
  for (const [id, h] of Object.entries(H)) {
    if (!h.cap) continue; const def = HISTORIAS.find(x => x.id === id); if (!def) { h.cap = null; continue; }
    const a = cv.presos.find(x => x.id === h.a) as PresoVivo | undefined; const g = cv.guardas.find(x => x.id === h.g);
    if ((h.a && (!a || a.morto)) || (h.g && !g)) { h.cap = null; h.fim = 'A história ficou pela metade: quem tava nela não tá mais aqui.'; fechadas.push(def.n); continue; }
    if ((h.prox as number) <= ctx.mes) return { inst: capitulo(def, h.cap as string, { a, g: g as GuardaVivo | undefined }, ctx), fechadas };
  }
  const ativas = Object.values(H).filter(h => h.cap).length;
  if (ativas < HI.max_ativas && rnd() < HI.chance_inicio) {
    const livres = HISTORIAS.filter(d => !H[d.id]);
    for (const d of livres.sort(() => rnd() - 0.5)) {
      let a: PresoVivo | undefined, g: GuardaVivo | undefined;
      if (d.npc) { const ok = (cv.presos as PresoVivo[]).filter(x => npcCabe(x, d.npc!, ctx) && !Object.values(H).some(h => h.cap && h.a === x.id)); if (!ok.length) continue; a = pick(ok, rnd); }
      if (d.agente) { const tr = (d.agente as Obj).tracos as string[] | undefined; const ok = (cv.guardas as GuardaVivo[]).filter(x => !tr || tr.includes(x.traco)); if (!ok.length) continue; g = pick(ok, rnd); }
      H[d.id] = { cap: 'c1', prox: ctx.mes, a: a?.id, g: g?.id, flags: [] };
      return { inst: capitulo(d, 'c1', { a, g }, ctx), fechadas };
    }
  }
  return { inst: null, fechadas };
}
function capitulo(d: (typeof HISTORIAS)[number], cap: string, w: { a?: PresoVivo; g?: GuardaVivo }, ctx: Ctx): Instancia {
  const C = d.caps[cap]; return { tipo: 'cap', id: d.id, cap, a: w.a?.id, g: w.g?.id, t: preencher(C.t, w, ctx.unidade), txt: preencher(C.txt, w, ctx.unidade), op: C.op };
}

/* ---------------- ex-presos na rua ---------------- */
/** Alguém que saiu da cadeia e pode cruzar contigo lá fora. */
export interface ExPreso { nome: string; vulgo: string; traco: string; rel: number; amigo?: boolean; inimigo?: boolean; hist?: string; saiu: number; visto?: boolean }
/** Quem sai vira ex-preso (se tinha alguma ligação contigo). */
export function viraExPreso(x: PresoVivo, mes: number, hist?: string): ExPreso | null {
  if (!x.amigo && !x.inimigo && !x.contato && Math.abs(x.rel) < 30) return null;
  return { nome: x.nome, vulgo: x.vulgo, traco: x.traco, rel: x.rel, amigo: x.amigo || x.rel >= 40, inimigo: x.inimigo || x.rel <= -40, hist, saiu: mes };
}
/** Sorteia um reencontro na rua. Devolve o ex-preso e o texto (da história, se tiver). */
export function reencontro(lista: ExPreso[], mes: number, rnd: Rnd = Math.random): { ex: ExPreso; t: string; txt: string; fx: Obj; emprego: boolean; perigo: boolean } | null {
  const ok = lista.filter(e => !e.visto && mes - e.saiu >= 2); if (!ok.length || rnd() >= C2.ex_presos.chance) return null;
  const ex = pick(ok, rnd); ex.visto = true; const def = HISTORIAS.find(h => h.id === ex.hist); const R = def?.rua as Obj | undefined;
  const w = { a: { vulgo: ex.vulgo } as PresoVivo };
  if (R) return { ex, t: preencher(R.t as string, w, ''), txt: preencher(R.txt as string, w, ''), fx: (R.fx as Obj) || {}, emprego: !!R.emprego, perigo: !!R.perigo };
  if (ex.inimigo) return { ex, t: `😠 ${ex.vulgo} te viu`, txt: `No ponto de ônibus, ${ex.vulgo}, que dividiu cela contigo e saiu de mal, te reconheceu. Ficou te encarando até o ônibus chegar.`, fx: { estresse: 6 }, emprego: false, perigo: true };
  return { ex, t: `🤝 ${ex.vulgo} na rua`, txt: `Tu encontrou ${ex.vulgo} no mercado de Casa Amarela. Ele tá ${ex.traco === 'malandro' ? 'cheio de negócio' : 'trabalhando'} e fez questão de pagar um caldo de cana. 'Cadeia junta gente que a rua separa, né?'`, fx: { humor: 6, solidao: -5 }, emprego: ex.traco !== 'malandro' && rnd() < 0.4, perigo: false };
}
