/**
 * Motor genérico de eventos do mundo (facções, rua, diplomacia, sucessão, reintegração, cadeias).
 * Os eventos são dados (data/eventos_*.json). O motor escolhe um evento que cabe no momento
 * (requisitos, raridade, intervalo, único), escolhe os papéis ({p}, {p2}, {m}...), preenche o texto
 * e resolve a escolha do jogador. Os efeitos em integrantes e moradores são aplicados aqui; o resto
 * volta como números pro jogo aplicar. Puro: sorteio injetado.
 * Design: prompt "Sistema de Facções e Rua 2.0", partes 1-3 e 7.
 */
import EF from '../../data/eventos_faccao.json';
import ER from '../../data/eventos_rua.json';
import EC from '../../data/eventos_cadeias.json';
import EI from '../../data/eventos_reintegracao.json';
import ESF from '../../data/eventos_familia.json';
import ESA from '../../data/eventos_afeto.json';
import { mexer, type Membro } from './integrantes';
import type { Morador } from './bairros2';

type Rnd = () => number;
type Dict = Record<string, unknown>;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Uma opção de um evento (os efeitos ficam soltos na própria opção, em `fx`, ou em `ok`/`falha`). */
export interface Opcao { t: string; chance?: Record<string, number>; ok?: Dict; falha?: Dict; msg?: string; custo?: number; [k: string]: unknown }
/** Um evento do mundo. */
export interface Evento { id: string; cat: string; raridade?: string; intervalo?: number; t: string; txt: string; req: Dict; op: Opcao[]; so_futuro?: boolean; e?: string }

/** Tudo que o jogo informa pro motor escolher um evento. */
export interface Ctx {
  mes: number; grana: number; rank: number; membro: boolean; patrao: boolean; preso?: boolean;
  /** reputações (rua, confianca, comunidade, notoriedade, credibilidade, influencia) + faccao (relação com a própria facção). */
  reps: Record<string, number>;
  faccao?: { n: string; lider: string; uniao: number; estab: number; crise: boolean; provisorio: boolean; codigo: string[]; viva: boolean; exPreso: boolean };
  outra?: { n: string; tregua: boolean; rompida: boolean; crise: boolean };
  membros: Membro[]; moradores: Morador[]; bairro: { i: number; n: string };
  territorioRecente?: boolean; faccaoMorta?: boolean;
  /** situação do jogador: emprego, negocio, egresso (meses desde que saiu), relacionamento, chuva, festa... */
  flags: Record<string, unknown>;
  /** pessoas da vida social (família, amigos, ex, filhos) pra papéis {x} e {y}. */
  gente?: PessoaCtx[];
  /** aplica efeitos numa pessoa da vida social (laço, memória, evolução). */
  aplicarX?: (id: string, fx: Dict, titulo: string) => void;
}
/** Uma pessoa da vida social vista pelo motor de eventos. */
export interface PessoaCtx { id: string; n: string; g: 'm' | 'f'; idade: number; rel: string; papel?: string; longe: number; amiz: number; ress: number; conj?: boolean; filhos?: number; cidade?: string; preso?: boolean; prof?: string }
/** O que o motor lembra entre um mês e outro (vai no save). */
export interface Memoria { ult: Record<string, number>; unicos: string[]; futuros: { m: number; id: string; p?: string; p2?: string; mo?: string; x?: string; y?: string }[] }
export const memoriaNova = (): Memoria => ({ ult: {}, unicos: [], futuros: [] });

/** Um evento pronto pra mostrar. */
export interface Instancia { ev: Evento; p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx; titulo: string; texto: string; ops: { t: string; pode: boolean }[]; futuro?: boolean }
/** O que sobrou pro jogo aplicar depois da escolha. */
export interface Resultado { fx: Record<string, unknown>; msg?: string; sucesso?: boolean; log: string[] }

const TODOS: Evento[] = [...(EF.eventos as Evento[]), ...(ER.eventos as Evento[]), ...(EC.eventos as Evento[]), ...(EI.eventos as Evento[]), ...(ESF.eventos as Evento[]), ...(ESA.eventos as Evento[])];
/** Todos os eventos carregados (por id). */
export const EVENTOS: Record<string, Evento> = Object.fromEntries(TODOS.map(e => [e.id, e]));
const PESO: Record<string, number> = EF.pesos;

/** Chaves de efeito que o motor ou o jogo sabem aplicar (o teste de conteúdo confere todas). */
export const CHAVES_FX = ['grana', 'custo', 'humor', 'saude', 'mente', 'rep', 'confianca', 'comunidade', 'notoriedade', 'influencia', 'credibilidade', 'faccao', 'estab', 'uniao', 'dipl', 'dipl_geral', 'oleo',
  'rel_p', 'rel_p2', 'conhece_p', 'sai_p', 'sai_p_chance', 'cura_p', 'futuro', 'flag', 'tira_flag', 'sai_faccao', 'apoia_crise', 'reflexao', 'emprego', 'bairro', 'rel_grupo', 'morador', 'verdade_p', 'msg', 'fx', 'chance', 'ok', 'falha', 't', 'conhece_m', 'rel_x', 'rel_y', 'mem_x', 'evoluir_x', 'cronica', 'romance'];
/** Requisitos que o motor entende. */
export const CHAVES_REQ = ['membro', 'crise', 'p', 'p2', 'm', 'rank_min', 'rank_max', 'tregua', 'rompida', 'uniao_max', 'patrao', 'territorio_recente', 'provisorio', 'ex_chefe_preso', 'faccao_morta', 'rep_min', 'mes_do_ano', 'f2_crise', 'flag', 'sem_flag', 'sem_faccao', 'grana_min', 'preso', 'rep', 'x', 'y', 'idade_min', 'idade_max', 'geracao_min'];

const passa = (n: Membro, f: Dict, ctx: Ctx): boolean => {
  const st = (f.status as string) || 'rua'; if ((n.status || 'rua') !== st) return false;
  if (f.rel_min != null && n.rel < (f.rel_min as number)) return false;
  if (f.grupo && n.grupo !== f.grupo) return false;
  if (f.conhece_min != null && (n.conhece || 0) < (f.conhece_min as number)) return false;
  if (f.ferido && !(n.ferida || (n.trauma || 0) > 20)) return false;
  if (f.voltou && !(n.voltouEm && ctx.mes - (n.voltouEm as number) < 6)) return false;
  if (f.rank_acima && n.r <= ctx.rank) return false;
  return true;
};
/** Numa história em andamento, a pessoa continua se não morreu, não largou e não mudou de lado. */
const segue = (n: Membro) => !['morto', 'saiu', 'outro_lado'].includes(n.status || 'rua');
const REL_GRUPOS: Record<string, string[]> = { pais: ['pai', 'mãe'], filhos: ['filho', 'filha'], irmaos: ['irmão', 'irmã'], avos: ['avô', 'avó'], netos: ['neto', 'neta'], par: ['namorado', 'namorada', 'marido', 'esposa', 'companheiro', 'companheira'], ex: ['ex'], familia: ['pai', 'mãe', 'irmão', 'irmã', 'avô', 'avó', 'tio', 'tia', 'primo', 'prima', 'sobrinho', 'sobrinha', 'filho', 'filha', 'neto', 'neta', 'cunhado', 'cunhada', 'sogro', 'sogra', 'genro', 'nora'], idosos: [] };
/** A pessoa da vida social combina com o filtro do evento? */
function passaX(x: PessoaCtx, f: Dict): boolean {
  if (x.preso && !f.preso) return false;
  if (f.rel) { const L = ([] as string[]).concat(f.rel as string).flatMap(r => REL_GRUPOS[r] || [r]); if (!(L.includes(x.rel) || (f.rel === 'amigo' && x.papel === 'amigo'))) return false; }
  if (f.papel && x.papel !== f.papel) return false;
  if (f.idade_min != null && x.idade < (f.idade_min as number)) return false; if (f.idade_max != null && x.idade > (f.idade_max as number)) return false;
  if (f.longe_min != null && x.longe < (f.longe_min as number)) return false; if (f.ress_min != null && x.ress < (f.ress_min as number)) return false; if (f.amiz_min != null && x.amiz < (f.amiz_min as number)) return false;
  if (f.fora && x.cidade === 'Recife') return false; if (f.sem_conj && x.conj) return false; if (f.com_conj && !x.conj) return false; if (f.com_filhos && !(x.filhos || 0)) return false;
  return true;
}
const temFlag = (ctx: Ctx, k: string) => { const v = ctx.flags[k]; return v !== undefined && v !== null && v !== false && v !== 0; };

/** O evento cabe agora? Devolve os papéis escolhidos, ou null. */
function cabe(ev: Evento, ctx: Ctx, rnd: Rnd, fixo?: { p?: string; p2?: string; mo?: string; x?: string; y?: string }): { p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx } | null {
  const r = ev.req || {}; const F = ctx.faccao;
  if (r.preso ? !ctx.preso : ctx.preso) return null;
  if (r.membro && !(ctx.membro && F)) return null;
  if (r.sem_faccao && ctx.membro) return null;
  if (r.patrao && !ctx.patrao) return null;
  if (r.crise && !F?.crise) return null;
  if (r.provisorio && !F?.provisorio) return null;
  if (r.ex_chefe_preso && !F?.exPreso) return null;
  if (r.faccao_morta && !ctx.faccaoMorta) return null;
  if (r.uniao_max != null && !(F && F.uniao <= (r.uniao_max as number))) return null;
  if (r.rank_min != null && ctx.rank < (r.rank_min as number)) return null;
  if (r.rank_max != null && ctx.rank > (r.rank_max as number)) return null;
  if (r.tregua && !ctx.outra?.tregua) return null;
  if (r.rompida && !ctx.outra?.rompida) return null;
  if (r.f2_crise && !ctx.outra?.crise) return null;
  if ((r.tregua || r.rompida || r.f2_crise || /\{f2\}/.test(ev.txt + ev.t)) && !ctx.outra) return null;
  if (r.territorio_recente && !ctx.territorioRecente) return null;
  if (r.rep_min != null && (ctx.reps.rua ?? 0) < (r.rep_min as number)) return null;
  if (r.rep) for (const [k, v] of Object.entries(r.rep as Record<string, number>)) if (v >= 0 ? (ctx.reps[k] ?? 50) < v : (ctx.reps[k] ?? 50) > -v) return null;
  if (r.grana_min != null && ctx.grana < (r.grana_min as number)) return null;
  if (r.mes_do_ano != null) { const ms = ([] as number[]).concat(r.mes_do_ano as number | number[]); if (!ms.includes(((ctx.mes % 12) + 12) % 12)) return null; }
  if (r.flag) for (const k of ([] as string[]).concat(r.flag as string)) if (!temFlag(ctx, k)) return null;
  if (r.sem_flag) for (const k of ([] as string[]).concat(r.sem_flag as string)) if (temFlag(ctx, k)) return null;
  if (r.idade_min != null && ((ctx.flags.idade as number) ?? 0) < (r.idade_min as number)) return null;
  if (r.idade_max != null && ((ctx.flags.idade as number) ?? 99) > (r.idade_max as number)) return null;
  if (r.geracao_min != null && ((ctx.flags.geracao as number) ?? 1) < (r.geracao_min as number)) return null;
  const out: { p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx } = {};
  for (const k of ['x', 'y'] as const) {
    if (!(r[k] || new RegExp(`\\{${k}\\}`).test(ev.txt + ev.t))) continue;
    const fixoId = fixo && (fixo as Record<string, string | undefined>)[k];
    const c = (ctx.gente || []).filter(x => x.id !== out.x?.id && (fixoId ? x.id === fixoId : passaX(x, (r[k] as Dict) || {})));
    if (!c.length) return null; out[k] = c[Math.floor(rnd() * c.length) % c.length];
  }
  const usaP = r.p || /\{p\}/.test(ev.txt + ev.t), usaP2 = r.p2 || /\{p2\}/.test(ev.txt + ev.t);
  if (usaP) {
    out.p = fixo?.p ? ctx.membros.find(n => n.id === fixo.p && segue(n)) : undefined; if (fixo?.p && !out.p) return null;
    if (!out.p) { const c = ctx.membros.filter(n => passa(n, (r.p as Dict) || {}, ctx)); if (!c.length) return null; out.p = c[Math.floor(rnd() * c.length) % c.length]; }
  }
  if (usaP2) {
    out.p2 = fixo?.p2 ? ctx.membros.find(n => n.id === fixo.p2 && segue(n)) : undefined; if (fixo?.p2 && !out.p2) return null;
    if (!out.p2) { const c = ctx.membros.filter(n => n !== out.p && passa(n, (r.p2 as Dict) || {}, ctx)); if (!c.length) return null; out.p2 = c[Math.floor(rnd() * c.length) % c.length]; }
  }
  if (r.m || /\{m\}/.test(ev.txt + ev.t)) {
    out.m = fixo?.mo ? ctx.moradores.find(x => x.id === fixo.mo && x.vivo && !x.mudou) : undefined; if (fixo?.mo && !out.m) return null;
    if (!out.m) { const f = (r.m as Dict) || {}; const c = ctx.moradores.filter(x => x.vivo && !x.mudou && (!f.arq || ([] as string[]).concat(f.arq as string).includes(x.arq)) && (f.opiniao_min == null || x.opiniao >= (f.opiniao_min as number))); if (!c.length) return null; out.m = c[Math.floor(rnd() * c.length) % c.length]; }
  }
  return out;
}

const nome1 = (n?: { n: string }) => (n ? n.n : '');
/** Preenche os papéis num texto. */
export function preencher(t: string, ctx: Ctx, pp: { p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx }, rnd: Rnd = Math.random): string {
  const F = ctx.faccao; const cal = ctx.flags.festa as string | undefined;
  return t.replace(/\[(a|o)\]/g, () => (pp.x?.g === 'f' ? 'a' : 'o')).replace(/\{(\w+)\}/g, (_, k: string) => {
    switch (k) {
      case 'p': return nome1(pp.p); case 'p2': return nome1(pp.p2); case 'm': return nome1(pp.m);
      case 'f': return F?.n || 'a organização'; case 'f2': return ctx.outra?.n || 'a outra organização'; case 'l': return F?.lider || 'o chefe';
      case 'b': return ctx.bairro.n; case 'codigo': return F?.codigo?.length ? F.codigo[Math.floor(rnd() * F.codigo.length) % F.codigo.length] : 'palavra dada é palavra cumprida';
      case 'sonho': return pp.p?.vida?.sonho || 'uma casa só dele'; case 'medo': return pp.p?.vida?.medo || 'morrer cedo';
      case 'festa': return cal || 'a festa do bairro';
      case 'trampo': return (ctx.flags.trampo as string) || 'o trampo'; case 'negocio': return (ctx.flags.negocio as string) || 'o negócio';
      case 'par': return (ctx.flags.par as string) || 'quem tu ama';
      case 'x': return pp.x?.n || 'alguém'; case 'y': return pp.y?.n || 'alguém'; case 'x_rel': return pp.x?.rel || 'parente'; case 'y_rel': return pp.y?.rel || 'parente';
      case 'x_prof': return pp.x?.prof || 'o trampo'; case 'sn': return (ctx.flags.sn as string) || 'da família'; case 'ante': return (ctx.flags.antepassado as string) || 'teu avô';
      default: return `{${k}}`;
    }
  });
}

const custoDe = (o: Opcao) => (o.custo as number) || ((o.fx as Dict | undefined)?.custo as number) || 0;
function montar(ev: Evento, ctx: Ctx, pp: { p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx }, rnd: Rnd, futuro = false): Instancia {
  return { ev, ...pp, futuro, titulo: preencher(ev.t, ctx, pp, rnd), texto: preencher(ev.txt, ctx, pp, rnd), ops: ev.op.map(o => ({ t: preencher(o.t, ctx, pp, rnd), pode: ctx.grana >= custoDe(o) })) };
}

/**
 * Sorteia o evento do mês (ou null). Primeiro vêm as continuações agendadas (cadeias); depois um
 * evento das categorias pedidas, pesado pela raridade e respeitando intervalo e únicos.
 */
export function sortear(ctx: Ctx, mem: Memoria, rnd: Rnd = Math.random, cats?: string[]): Instancia | null {
  const venc = mem.futuros.filter(f => f.m <= ctx.mes);
  for (const f of venc) {
    mem.futuros = mem.futuros.filter(x => x !== f); const ev = EVENTOS[f.id]; if (!ev) continue;
    const pp = cabe({ ...ev, req: { ...ev.req, membro: false } }, ctx, rnd, f); if (!pp) continue;
    if ((f.p && !pp.p) || (f.mo && !pp.m) || (f.x && !pp.x)) continue;   // a pessoa já não tá (morreu, saiu): a história acaba aqui
    mem.ult[ev.id] = ctx.mes; return montar(ev, ctx, pp, rnd, true);
  }
  const ok: { ev: Evento; pp: { p?: Membro; p2?: Membro; m?: Morador; x?: PessoaCtx; y?: PessoaCtx }; w: number }[] = [];
  for (const ev of TODOS) {
    if (ev.so_futuro || (cats && !cats.includes(ev.cat))) continue;
    if (ev.raridade === 'unico' && mem.unicos.includes(ev.id)) continue;
    const u = mem.ult[ev.id]; if (u != null && ctx.mes - u < (ev.intervalo ?? 12)) continue;
    const pp = cabe(ev, ctx, rnd); if (!pp) continue;
    ok.push({ ev, pp, w: PESO[ev.raridade || 'comum'] ?? 10 });
  }
  if (!ok.length) return null;
  let r = rnd() * ok.reduce((a, b) => a + b.w, 0); let esc = ok[0];
  for (const x of ok) { r -= x.w; if (r < 0) { esc = x; break; } }
  mem.ult[esc.ev.id] = ctx.mes; if (esc.ev.raridade === 'unico') mem.unicos.push(esc.ev.id);
  return montar(esc.ev, ctx, esc.pp, rnd);
}

/** Chance de dar certo: base + coeficiente × reputação (ou relação com a facção). */
export function chanceDe(ch: Record<string, number>, ctx: Ctx): number {
  let v = ch.base ?? 0.5; for (const [k, c] of Object.entries(ch)) if (k !== 'base') v += c * (ctx.reps[k] ?? 0);
  return cl(v, 0.05, 0.95);
}

const META = ['t', 'chance', 'ok', 'falha', 'fx', 'msg', 'verdade_p'];
const soma = (a: Record<string, unknown>, b: Dict) => { for (const [k, v] of Object.entries(b)) { if (typeof v === 'number' && typeof a[k] === 'number') a[k] = (a[k] as number) + v; else if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object') a[k] = { ...(a[k] as Dict), ...(v as Dict) }; else a[k] = v; } };

/**
 * Resolve a escolha. Aplica o que é das pessoas (relação, sair, curar, conhecer, opinião do morador),
 * agenda continuações e devolve o resto pro jogo.
 */
export function resolver(inst: Instancia, idx: number, ctx: Ctx, mem: Memoria, rnd: Rnd = Math.random): Resultado {
  const o = inst.ev.op[idx]; const log: string[] = []; const fx: Record<string, unknown> = {};
  if (!o) return { fx, log };
  soma(fx, (o.fx as Dict) || {}); for (const [k, v] of Object.entries(o)) if (!META.includes(k)) soma(fx, { [k]: v });
  let msg = o.msg; let sucesso: boolean | undefined;
  if (o.chance || o.verdade_p) {
    // "verdade_p": o resultado depende do que o integrante realmente é (lealdade escondida), não da sorte
    sucesso = o.verdade_p ? (inst.p?.leal ?? 50) >= 35 : rnd() < chanceDe(o.chance!, ctx);
    const r = (sucesso ? o.ok : o.falha) || {}; soma(fx, r); msg = (r.msg as string) ?? msg; delete fx.msg;
  }
  const custo = (fx.custo as number) || 0; delete fx.custo; if (custo) fx.grana = ((fx.grana as number) || 0) - custo;
  const pp = { p: inst.p, p2: inst.p2, m: inst.m, x: inst.x, y: inst.y };
  if (inst.p && fx.rel_p) mexer(inst.p, fx.rel_p as Dict as never);
  if (inst.p2 && fx.rel_p2) mexer(inst.p2, fx.rel_p2 as Dict as never);
  if (inst.p && fx.conhece_p) inst.p.conhece = Math.min(5, (inst.p.conhece || 0) + (fx.conhece_p as number));
  if (inst.p && fx.cura_p) { inst.p.ferida = 0; inst.p.trauma = Math.max(0, (inst.p.trauma || 0) - 30); }
  if (inst.p && (fx.sai_p || (fx.sai_p_chance && rnd() < (fx.sai_p_chance as number)))) { inst.p.status = 'saiu'; log.push(`🚪 ${inst.p.n} largou a facção.`); fx.saiu = inst.p.id; }
  if (fx.rel_grupo) { const g = fx.rel_grupo as { grupo: string; d: number; attr?: string }; for (const n of ctx.membros) if (n.status === 'rua' && (g.grupo === 'todos' || n.grupo === g.grupo)) mexer(n, { [g.attr || 'resp']: g.d } as never); }
  if (inst.m) { if (fx.morador) { const d = fx.morador as { opiniao?: number }; inst.m.opiniao = cl(inst.m.opiniao + (d.opiniao || 0)); } if (fx.conhece_m) inst.m.conhece = Math.min(5, (inst.m.conhece || 0) + (fx.conhece_m as number));
    inst.m.mem = [{ m: ctx.mes, t: preencher(inst.ev.t, ctx, pp, rnd).replace(/^\S+\s/, '') + ': ' + preencher(o.t, ctx, pp, rnd).replace(/^\S+\s/, '') }, ...(inst.m.mem || [])].slice(0, 6); }
  if (inst.p) inst.p.mem = [{ m: ctx.mes, t: preencher(o.t, ctx, pp, rnd).replace(/^\S+\s/, '') }, ...((inst.p.mem as unknown[]) || [])].slice(0, 6);
  if (fx.futuro) { const f = fx.futuro as { meses: number; evento: string }; mem.futuros.push({ m: ctx.mes + f.meses, id: f.evento, p: inst.p?.id, p2: inst.p2?.id, mo: inst.m?.id, x: inst.x?.id, y: inst.y?.id }); }
  const tit = preencher(inst.ev.t, ctx, pp, rnd);
  if (inst.x && ctx.aplicarX && (fx.rel_x || fx.mem_x || fx.evoluir_x || fx.romance)) ctx.aplicarX(inst.x.id, { laco: fx.rel_x, mem: fx.mem_x ? preencher(String(fx.mem_x), ctx, pp, rnd) : undefined, evoluir: fx.evoluir_x, romance: fx.romance, op: preencher(o.t, ctx, pp, rnd) }, tit);
  if (inst.y && ctx.aplicarX && fx.rel_y) ctx.aplicarX(inst.y.id, { laco: fx.rel_y }, tit);
  if (fx.cronica) fx.cronica = preencher(String(fx.cronica), ctx, pp, rnd);
  if (mem.futuros.length > 12) mem.futuros = mem.futuros.slice(-12);
  if (msg) msg = preencher(msg, ctx, pp, rnd);
  for (const k of ['rel_p', 'rel_p2', 'conhece_p', 'cura_p', 'sai_p', 'sai_p_chance', 'rel_grupo', 'morador', 'conhece_m', 'futuro', 'rel_x', 'rel_y', 'mem_x', 'evoluir_x', 'romance']) delete fx[k];
  return { fx, msg, sucesso, log };
}
