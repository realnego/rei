/**
 * Vida na cadeia: turnos do mês, atividades, remição em dias, comportamento carcerário, falta grave,
 * progressão de regime, livramento condicional e eventos com escolhas. Regras em data/cadeia_rotina.json.
 *
 * Puro: o módulo só mexe no estado da prisão (`Prisao`). O que é de fora (dinheiro, saúde, família,
 * facção) volta como `Efeito` pra o jogo aplicar. O sorteio entra por `rnd`, pra testar.
 */
import DADOS from '../../data/cadeia_rotina.json';

/** Estado de quem tá preso (o campo `s.prison` do jogo; os antigos continuam valendo). */
export interface Prisao {
  left: number; total: number; m: number; prep: number; side?: string | null; cel?: boolean;
  regime?: 'fechado' | 'semiaberto' | 'aberto'; comport?: number; turnos?: number; feitas?: string[];
  remDias?: number; remMeses?: number; livros?: number; livrosAno?: number; divida?: number; faltas?: { m: number; t: string }[];
  db?: number; penaNaDb?: number; fracProg?: number; fracLiv?: number | null; irmao?: boolean; cultos?: number; escola?: number; certificados?: number;
  mesAtual?: number; work?: number; study?: number; pad?: { m: number; t: string }; penaTotal?: number; [k: string]: unknown;
}

/** O que acontece fora do estado da prisão. */
export interface Efeito { grana?: number; saude?: number; humor?: number; fam?: number; parceira?: number; facc?: number; x9?: boolean; transfere?: boolean; certificado?: number; eja?: boolean; medio?: boolean }

/** Uma opção de evento ou atividade, como vem do JSON. */
export interface Opcao {
  t?: string; fx?: Record<string, unknown>; ok?: Record<string, unknown>; falha?: Record<string, unknown>;
  teste?: Record<string, number>; precisa?: Record<string, unknown>; custo?: number; luta?: Luta; fuga?: { chance: number };
  encceja?: boolean; pagar_divida?: boolean; [k: string]: unknown;
}
/** Uma briga que o jogo abre no combate. */
export interface Luta { n: string; hp: number; atk: [number, number]; acc: number; dois?: boolean; venc: Record<string, unknown>; perd: Record<string, unknown> }
/** Um evento sorteado no mês. */
export interface Evento { id: string; peso: number; t: string; txt: string; precisa?: Record<string, unknown>; op: Opcao[] }
/** Uma atividade de turno. */
export interface Atividade extends Opcao { id: string; e: string; n: string; d: string; regime?: string[]; msg?: string; leitura?: boolean; culto?: boolean; aposta?: number; eja?: boolean }

export const REGRAS = DADOS;
export const ATIVIDADES = DADOS.atividades as unknown as Atividade[];
export const EVENTOS = DADOS.eventos as unknown as Evento[];
const CP = DADOS.comportamento, RM = DADOS.remicao;
type Rnd = () => number;

/** O que o jogo conta pra ver se um evento ou atividade cabe agora. */
export interface Contexto { familia?: boolean; parceira?: boolean; medio?: boolean; grana?: number }

/** Completa uma prisão antiga com os campos novos (save de versão anterior). */
export function completar(p: Prisao, mes = 0): Prisao {
  p.regime ??= 'fechado'; p.comport ??= CP.inicial; p.turnos ??= DADOS.turnos_mes; p.feitas ??= [];
  p.remDias ??= 0; p.remMeses ??= 0; p.livros ??= 0; p.livrosAno ??= Math.floor(mes / 12); p.divida ??= 0; p.faltas ??= [];
  p.db ??= p.m || 0; p.penaNaDb ??= p.left + (p.m || 0); p.fracProg ??= 1 / 6; if (p.fracLiv === undefined) p.fracLiv = null;
  p.cultos ??= 0; p.escola ??= 0; p.certificados ??= 0; p.mesAtual ??= mes;
  return p;
}

/** Bom, regular ou mau — como o diretor atesta (precisa de bom pra progredir). */
export function classeComportamento(c: number): 'bom' | 'regular' | 'mau' {
  return c >= CP.bom ? 'bom' : c >= CP.mau ? 'regular' : 'mau';
}

/** Soma dias de remição; a cada 30 a pena cai 1 mês. Devolve quantos meses caíram agora. */
export function remir(p: Prisao, dias: number): number {
  p.remDias = (p.remDias || 0) + dias; let caiu = 0;
  while (p.remDias >= 30 && p.left > 1) { p.remDias -= 30; p.left--; p.remMeses = (p.remMeses || 0) + 1; caiu++; }
  return caiu;
}

/**
 * Falta grave (LEP art. 50): o comportamento cai na hora e abre um PAD (procedimento disciplinar).
 * Quem decide a perda de remição (até 1/3, art. 127) e a regressão (art. 118) é o juiz, depois — ver `decidirPAD`.
 */
export function faltaGrave(p: Prisao, motivo: string): { pendente: true; perdeuMeses: number; regrediu: boolean } {
  p.comport = Math.max(0, (p.comport ?? CP.inicial) + CP.falta_grave);
  (p.faltas ??= []).unshift({ m: p.m, t: motivo });
  p.pad = { m: p.m, t: motivo };
  return { pendente: true, perdeuMeses: 0, regrediu: false };
}
/**
 * O juiz decide o PAD. Com defesa (Defensoria ou advogado) a chance de anular é maior. Se confirmar: perde de 0 a 1/3
 * da remição (o juiz gradua), a data-base da progressão recomeça (Súmula 534 do STJ; o livramento não, Súmula 441)
 * e o semiaberto pode regredir pro fechado.
 */
export function decidirPAD(p: Prisao, defesa: 'nenhuma' | 'defensoria' | 'advogado', rnd: () => number = Math.random): { absolvido: boolean; perdeuMeses: number; regrediu: boolean; motivo: string } {
  const pad = p.pad as { m: number; t: string } | undefined; if (!pad) return { absolvido: true, perdeuMeses: 0, regrediu: false, motivo: '' };
  delete p.pad;
  const anula = rnd() < (defesa === 'advogado' ? 0.3 : defesa === 'defensoria' ? 0.2 : 0.06);
  if (anula) { (p.faltas ??= []).shift(); p.comport = Math.min(100, (p.comport ?? CP.inicial) + 20); return { absolvido: true, perdeuMeses: 0, regrediu: false, motivo: pad.t }; }
  const fracao = CP.perde_remicao_grave * (0.4 + rnd() * 0.6);
  const perde = Math.floor((p.remMeses || 0) * fracao + 0.001);
  p.remMeses = (p.remMeses || 0) - perde; p.left += perde; p.remDias = Math.floor((p.remDias || 0) * (1 - fracao));
  p.db = p.m; p.penaNaDb = p.left;
  const regrediu = p.regime === 'semiaberto' && rnd() < 0.65; if (regrediu) p.regime = 'fechado';
  return { absolvido: false, perdeuMeses: perde, regrediu, motivo: pad.t };
}
/** Meses de pena cumprida desde a data-base (remição conta como pena cumprida, LEP art. 128). */
export const cumpridoNaDb = (p: Prisao) => (p.m - (p.db ?? 0)) + (p.remMeses || 0);
/** Meses que faltam pra poder pedir a progressão. */
export function faltaPraProgredir(p: Prisao): number {
  return Math.max(0, Math.ceil((p.penaNaDb ?? p.left) * (p.fracProg ?? 1 / 6)) - cumpridoNaDb(p));
}
/** Pode progredir: cumpriu a fração e tem bom comportamento. */
export function podeProgredir(p: Prisao): boolean {
  return p.regime !== 'aberto' && faltaPraProgredir(p) === 0 && classeComportamento(p.comport ?? 0) === 'bom';
}
/** Sobe de regime. Do semiaberto pro aberto a pessoa sai (o jogo solta). Devolve o regime novo. */
export function progredir(p: Prisao): 'semiaberto' | 'aberto' {
  const novo = p.regime === 'fechado' ? 'semiaberto' : 'aberto'; p.regime = novo; p.db = p.m; p.penaNaDb = p.left; return novo;
}
/** Meses que faltam pro livramento condicional (null = a lei não deixa). */
export function faltaPraLivramento(p: Prisao): number | null {
  if (p.fracLiv == null) return null;
  // a fração conta sobre a pena total aplicada, não sobre o limite de 40 anos (Súmula 715 do STF)
  const cumprido = p.m + (p.remMeses || 0); const pena = (p.penaTotal as number | undefined) ?? (cumprido + p.left);
  return Math.max(0, Math.ceil(pena * p.fracLiv) - cumprido);
}
/** Livramento: cumpriu a fração, comportamento bom e nenhuma falta grave nos últimos 12 meses (art. 83, III). */
export function podeLivramento(p: Prisao): boolean {
  const f = faltaPraLivramento(p); if (f == null || f > 0) return false;
  return classeComportamento(p.comport ?? 0) === 'bom' && !(p.faltas || []).some(x => p.m - x.m < 12);
}

/** Atende o "precisa" de um evento, atividade ou opção? */
export function cabe(p: Prisao, req: Record<string, unknown> | undefined, ctx: Contexto = {}): boolean {
  if (!req) return true;
  if (req.cel === true && !p.cel) return false; if (req.cel === false && p.cel) return false;
  if (req.side && !p.side) return false; if (req.familia && !ctx.familia) return false; if (req.parceira && !ctx.parceira) return false;
  if (req.prep_min != null && p.prep < (req.prep_min as number)) return false;
  if (req.divida && !(p.divida! > 0)) return false; if (req.sem_divida && p.divida! > 0) return false;
  if (req.nao_irmao && p.irmao) return false; if (req.sem_medio && ctx.medio) return false;
  if (req.comport_bom && classeComportamento(p.comport ?? 0) !== 'bom') return false;
  return true;
}

/** Atividades que dá pra fazer agora (regime, requisitos, livros no ano). */
export function atividadesDisponiveis(p: Prisao, ctx: Contexto = {}): Atividade[] {
  return ATIVIDADES.filter(a => (!a.regime || a.regime.includes(p.regime!)) && cabe(p, a.precisa, ctx) && (!a.leitura || (p.livros || 0) < RM.livros_ano));
}

/** Chance de um teste dar certo (base + respeito, comportamento, saúde, escola). */
export function chance(p: Prisao, t: Record<string, number>, saude = 100): number {
  const c = (t.base || 0) + (t.prep || 0) * p.prep + (t.comport || 0) * (p.comport ?? 0) + (t.saude || 0) * saude + (t.escola || 0) * Math.min(6, p.escola || 0);
  return Math.max(0.03, Math.min(0.97, c));
}

/** Resultado de resolver uma opção: o que mudou fora, a mensagem, briga ou fuga a fazer. */
export interface Resultado { fx: Efeito; msg: string; luta?: Luta; fuga?: number; falta?: { perdeuMeses: number; regrediu: boolean }; caiu?: number; deuCerto?: boolean }

/** Aplica um bloco de efeitos: o que é da prisão muda aqui, o resto volta em `fx`. */
export function aplicar(p: Prisao, e: Record<string, unknown> | undefined, out: Resultado): void {
  if (!e) return; const n = (k: string) => (typeof e[k] === 'number' ? (e[k] as number) : 0);
  if (n('prep')) p.prep = Math.max(0, p.prep + n('prep'));
  if (n('comport')) p.comport = Math.max(0, Math.min(100, (p.comport ?? CP.inicial) + n('comport')));
  if (n('dias')) out.caiu = (out.caiu || 0) + remir(p, n('dias'));
  if (n('pena')) p.left = Math.max(1, p.left + n('pena'));
  if (n('divida')) p.divida = Math.max(0, (p.divida || 0) + n('divida'));
  if (e.cel === false) p.cel = false; if (e.cel === true) p.cel = true;
  if (e.irmao) p.irmao = true;
  for (const k of ['grana', 'saude', 'humor', 'fam', 'parceira', 'facc', 'certificado'] as const) if (n(k)) out.fx[k] = (out.fx[k] || 0) + n(k);
  if (e.x9) out.fx.x9 = true; if (e.transfere) out.fx.transfere = true;
  if (e.falta === 'grave') out.falta = faltaGrave(p, (typeof e.msg === 'string' && e.msg) || out.msg || 'falta grave');
  else if (e.falta === 'media') p.comport = Math.max(0, (p.comport ?? CP.inicial) + CP.falta_media);
  if (typeof e.msg === 'string' && e.msg) out.msg = e.msg;
}

/** Resolve uma opção (de evento ou atividade): testa a sorte, aplica os efeitos e diz o que houve. */
export function resolver(p: Prisao, op: Opcao, rnd: Rnd = Math.random, saude = 100): Resultado {
  const out: Resultado = { fx: {}, msg: (op.msg as string) || '' };
  if (op.custo) out.fx.grana = -(op.custo);
  if (op.luta) { out.luta = op.luta; aplicar(p, op.fx, out); return out; }
  if (op.fuga) { out.fuga = op.fuga.chance; return out; }
  if (op.pagar_divida) { out.fx.grana = (out.fx.grana || 0) - (p.divida || 0); p.divida = 0; }
  if (op.teste) {
    out.deuCerto = rnd() < chance(p, op.teste, saude);
    if (out.deuCerto && op.encceja) { out.fx.medio = true; out.caiu = remir(p, RM.encceja_dias); }
    aplicar(p, out.deuCerto ? op.ok : op.falha, out);
  }
  aplicar(p, op.fx, out);
  return out;
}

/** Faz uma atividade: gasta um turno e não repete no mês. */
export function fazerAtividade(p: Prisao, id: string, ctx: Contexto = {}, rnd: Rnd = Math.random, saude = 100): Resultado | { erro: string } {
  const a = ATIVIDADES.find(x => x.id === id); if (!a) return { erro: 'atividade desconhecida' };
  if ((p.turnos ?? 0) <= 0) return { erro: 'Sem tempo esse mês. Passa o mês.' };
  if ((p.feitas || []).includes(id)) return { erro: 'Já fez isso esse mês' };
  if (!atividadesDisponiveis(p, ctx).includes(a)) return { erro: 'Não dá pra fazer isso agora' };
  if ((a.custo || a.aposta) && (ctx.grana ?? 0) < (a.custo || a.aposta || 0)) return { erro: 'Sem dinheiro' };
  p.turnos = (p.turnos ?? 1) - 1; (p.feitas ??= []).push(id);
  const r = resolver(p, a, rnd, saude); if (!r.msg && a.msg) r.msg = a.msg;
  if (a.leitura && r.deuCerto) p.livros = (p.livros || 0) + 1;
  if (a.culto) { p.cultos = (p.cultos || 0) + 1; }
  if (a.eja || id === 'escola' || id === 'curso') { p.escola = (p.escola || 0) + 1; if (a.eja) r.fx.eja = true; }
  if (id === 'oficina') p.work = (p.work || 0) + 1; if (id === 'escola') p.study = (p.study || 0) + 1;
  return r;
}

/** Vira o mês na cadeia: devolve os turnos, recupera comportamento, zera livros no ano novo, cobra juros da dívida. */
export function virarMes(p: Prisao, mes: number): void {
  p.turnos = DADOS.turnos_mes; p.feitas = [];
  if (!(p.faltas || []).some(f => p.m - f.m < 3)) p.comport = Math.min(100, (p.comport ?? CP.inicial) + CP.recupera_mes);
  const ano = Math.floor(mes / 12); if (ano !== p.livrosAno) { p.livrosAno = ano; p.livros = 0; }
  if ((p.divida || 0) > 0) p.divida = Math.round(p.divida! * 1.1);
  p.mesAtual = mes;
}

/** Sorteia o evento do mês entre os que cabem, pelo peso. */
export function sortearEvento(p: Prisao, ctx: Contexto = {}, rnd: Rnd = Math.random, ultimo?: string): Evento | null {
  const ok = EVENTOS.filter(e => e.id !== ultimo && cabe(p, e.precisa, ctx)); if (!ok.length) return null;
  const tot = ok.reduce((s, e) => s + e.peso, 0); let r = rnd() * tot;
  for (const e of ok) { r -= e.peso; if (r < 0) return e; }
  return ok[ok.length - 1];
}
