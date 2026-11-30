/**
 * Cadeia 2.0 — a base: unidades prisionais, hierarquia (consideração), fama que nasce dos atos,
 * mente do preso, economia da cadeia, acontecimentos coletivos, visitas e volta pra rua.
 * Regras e números em data/cadeia2.json. Puro: mexe só no estado da prisão que recebe; sorteio injetado.
 */
import DADOS from '../../data/cadeia2.json';

type Rnd = () => number;
const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Uma unidade prisional. */
export interface Unidade { n: string; regimes: string[]; capacidade: number; populacao: number; infra: number; seguranca: number; sanitaria: number; comida: number; trabalho: number; estudo: number; distancia: number; faccoes: number; d: string }
export const UNIDADES = DADOS.unidades as Record<string, Unidade>;
export const C2 = DADOS;

/** Os atributos da mente. */
export interface Psico { mente: number; esperanca: number; saudade: number; solidao: number; estresse: number; adaptacao: number }
/** Um acontecimento coletivo em andamento. */
export interface Coletivo { id: string; ate: number }
/** O que a Cadeia 2.0 guarda na prisão (junto dos campos antigos). */
export interface Prisao2 {
  m: number; left: number; prep: number; regime?: string; side?: string | null; uni?: string; place?: string;
  atos?: Record<string, number>; psi?: Psico; itens?: Record<string, number>; coletivos?: Coletivo[]; semVisita?: number;
  promessas?: { id: string; npc?: string; quem: string; t: string; ate: number; valor?: number }[]; frente?: boolean;
  [k: string]: unknown;
}

/* ---------------- unidades ---------------- */
/** A unidade da prisão (migra nome antigo de save velho). */
export function unidadeDe(p: Prisao2): string {
  if (p.uni && UNIDADES[p.uni]) return p.uni;
  const velho = (DADOS.unidades_antigas as Record<string, string>)[p.place || ''];
  const achada = Object.keys(UNIDADES).find(k => UNIDADES[k].n === p.place);
  p.uni = achada || velho || 'barro_alto'; p.place = UNIDADES[p.uni].n; return p.uni;
}
/** Escolhe uma unidade pro regime (sem repetir a atual numa transferência). */
export function escolherUnidade(regime: string, rnd: Rnd = Math.random, fora?: string): string {
  const ok = Object.keys(UNIDADES).filter(k => UNIDADES[k].regimes.includes(regime === 'semiaberto' ? 'semiaberto' : 'fechado') && k !== fora);
  return ok[Math.floor(rnd() * ok.length) % ok.length] || 'barro_alto';
}
/** Quanto a unidade tá acima da capacidade (1 = lotada certinho). */
export const superlotacao = (u: Unidade) => u.populacao / u.capacidade;

/* ---------------- hierarquia e fama ---------------- */
/** Registra um ato que conta pra fama e pra consideração. */
export function registrar(p: Prisao2, ato: string, n = 1): void { p.atos ??= {}; p.atos[ato] = (p.atos[ato] || 0) + n; }
/** Consideração no pavilhão: respeito + tempo + atos. */
export function consideracao(p: Prisao2): number {
  const W = DADOS.hierarquia.pesos as Record<string, number>; const a = p.atos || {};
  let c = p.prep * W.prep + p.m * W.mes;
  for (const k of ['solid', 'palavra', 'desenrolo', 'quebra', 'lingua', 'briga']) c += (a[k] || 0) * (W[k] || 0);
  return Math.max(0, Math.round(c));
}
export type Posicao = (typeof DADOS.hierarquia.posicoes)[number];
/** A posição na hierarquia da cadeia. Frente só com o convite aceito (p.frente). */
export function posicao(p: Prisao2): Posicao {
  const c = consideracao(p); const L = DADOS.hierarquia.posicoes.filter(x => x.id !== 'frente');
  if (p.frente && p.side) return DADOS.hierarquia.posicoes.find(x => x.id === 'frente')!;
  return [...L].reverse().find(x => c >= x.min) || L[0];
}
/** Pode ser chamado pra frente da facção? */
export function podeSerFrente(p: Prisao2, relFaccao: number): boolean {
  const F = DADOS.hierarquia.posicoes.find(x => x.id === 'frente')!; const E = F.exige!;
  return !!p.side && !p.frente && consideracao(p) >= F.min && relFaccao >= E.rel_faccao && p.m >= E.meses;
}
/** A posição libera essa ação? */
export const libera = (p: Prisao2, acao: string) => ((posicao(p) as Posicao & { libera?: string[] }).libera || []).includes(acao);
export type Tag = (typeof DADOS.reputacao.tags)[number];
/** A fama no pavilhão (do mais forte pro mais fraco). */
export function fama(p: Prisao2): Tag[] {
  const a = p.atos || {};
  return DADOS.reputacao.tags.filter(t => {
    const se = t.se as unknown as Record<string, number>;
    for (const k in se) { if (k.endsWith('_max')) { if ((a[k.slice(0, -4)] || 0) > se[k]) return false; } else if ((a[k] || 0) < se[k]) return false; }
    return true;
  });
}
/** Soma o efeito da fama numa chave (favor, rixa, rel_mes, guarda, mediar). */
export function famaFx(p: Prisao2, k: string): number { return fama(p).reduce((s, t) => s + ((t.fx as unknown as Record<string, number>)[k] || 0), 0); }

/* ---------------- mente ---------------- */
export const psicoInicial = (): Psico => ({ ...DADOS.psico.inicial });
/** O que mexeu na cabeça do preso neste mês. */
export interface MesPsico { lotacao: number; rixas: number; faltaPendente: boolean; fome: boolean; semHigiene: boolean; coletivos: number; atividades: string[]; visitas: number; cartas: number; chapas: number; conversas: number; penaAnos: number; progressaoPerto: boolean; noticiaRuim: number; referencia: boolean; fx?: Record<string, number> }
/** Vira o mês da cabeça: devolve se teve insônia, se ficou sem disposição e se entrou em crise. */
export function psicoMes(p: Prisao2, c: MesPsico, rnd: Rnd = Math.random): { insonia: boolean; semDisposicao: boolean; crise: boolean } {
  const P = DADOS.psico; const s = (p.psi ??= psicoInicial()); const at = (x: string) => c.atividades.includes(x) ? 1 : 0;
  s.saudade = clamp(s.saudade + P.saudade.base + (c.visitas ? 0 : Math.min(10, (p.semVisita || 0) * P.saudade.sem_visita_mes)) + c.visitas * P.saudade.visita + c.cartas * P.saudade.carta + (c.fx?.saudade || 0));
  s.solidao = clamp(s.solidao + P.solidao.base + c.chapas * P.solidao.por_chapa + c.visitas * P.solidao.visita + c.conversas * P.solidao.conversa);
  const E = P.estresse;
  s.estresse = clamp(s.estresse + E.base + Math.max(0, c.lotacao - 1) * E.lotacao + c.rixas * E.rixa + (c.faltaPendente ? E.falta_pendente : 0) + (c.fome ? E.fome : 0) + (c.semHigiene ? E.sem_higiene : 0) + c.coletivos * E.coletivo
    + at('culto') * E.culto + at('malhar') * E.malhar + at('leitura') * E.leitura + at('futebol') * E.futebol + (c.fx?.estresse || 0));
  const H = P.esperanca;
  s.esperanca = clamp(s.esperanca + H.base + c.penaAnos * H.pena_longa_anos + (at('escola') + at('curso')) * H.estudo + (c.progressaoPerto ? H.progressao_perto : 0) + Math.min(1, c.visitas) * H.visita + c.noticiaRuim * H.noticia_ruim + (c.fx?.esperanca || 0));
  s.adaptacao = clamp(s.adaptacao + P.adaptacao.mes + (c.referencia ? P.adaptacao.referencia : 0));
  const M = P.mente; const alvo = clamp(M.alvo_base + s.estresse * M.estresse + s.solidao * M.solidao + s.saudade * M.saudade + s.esperanca * M.esperanca);
  s.mente = clamp(s.mente + (alvo - s.mente) * M.passo);
  const L = P.limites;
  return { insonia: s.estresse >= L.insonia_estresse && rnd() < 0.6, semDisposicao: s.mente < L.sem_disposicao_mente, crise: s.mente < L.crise_mente && rnd() < 0.5 };
}
/** Quanto a cabeça mexe nos testes (mente ruim atrapalha). */
export const modMente = (p: Prisao2) => ((p.psi?.mente ?? 70) < DADOS.psico.limites.teste_mente ? -0.12 : 0);
/** Texto curto pra cada atributo, pra não ficar só a barra. */
export function leituraPsico(s: Psico): string[] {
  const L: string[] = [];
  if (s.mente < 35) L.push('A cabeça tá pesada: dorme mal e tudo irrita.'); else if (s.mente > 75) L.push('Tá firme da cabeça.');
  if (s.esperanca < 25) L.push('Acha que nunca vai sair daqui.'); else if (s.esperanca > 70) L.push('Já faz planos pra quando sair.');
  if (s.saudade > 70) L.push('A saudade de casa aperta toda noite.');
  if (s.solidao > 70) L.push('Se sente sozinho mesmo no meio de 15 homens.');
  if (s.estresse > 70) L.push('Tá no limite: qualquer coisa vira briga.');
  if (s.adaptacao > 60) L.push('Já se acostumou com a cadeia. A rua vai estranhar.');
  return L;
}

/* ---------------- economia ---------------- */
export type Item = keyof typeof DADOS.economia.itens;
/** Preço de cada item na cantina este mês (unidade, escassez, posição e sorteio). */
export function precos(p: Prisao2, fx: Record<string, unknown> = {}, rnd: Rnd = Math.random): Record<string, number> {
  const u = UNIDADES[unidadeDe(p)], E = DADOS.economia, out: Record<string, number> = {}; const mult = (fx.preco || {}) as Record<string, number>;
  const desconto = (posicao(p) as Posicao).desconto || 0;
  for (const [k, it] of Object.entries(E.itens)) {
    if (!it.preco) continue;
    const loc = 1 + (3 - u.infra) * 0.08 + Math.max(0, superlotacao(u) - 1.5) * 0.06;
    out[k] = Math.max(1, Math.round(it.preco * loc * (mult[k] || 1) * (1 + (rnd() * 2 - 1) * E.variacao) * (1 - desconto)));
  }
  return out;
}
/** Gasta o que o preso usa no mês. Devolve se passou fome (comida ruim sem rancho) e se ficou sem higiene. */
export function consumoMes(p: Prisao2, comidaUnidade: number): { fome: boolean; semHigiene: boolean } {
  const it = (p.itens ??= {}); let fome = false, semHigiene = false;
  if ((it.higiene || 0) > 0) it.higiene--; else semHigiene = true;
  if ((it.comida || 0) > 0) it.comida--; else if (comidaUnidade <= 2) fome = true;
  if ((it.chinelo || 0) > 0 && Math.random() < 0.08) it.chinelo--;
  return { fome, semHigiene };
}
/** Compra um item. */
export function comprar(p: Prisao2, item: string, qtd: number, preco: Record<string, number>, grana: number): { custo: number; erro?: string } {
  const pr = preco[item]; if (!pr) return { custo: 0, erro: 'Não tem isso na cantina' };
  const custo = pr * qtd; if (custo > grana) return { custo, erro: 'Sem dinheiro' };
  (p.itens ??= {})[item] = (p.itens[item] || 0) + qtd; return { custo };
}

/* ---------------- acontecimentos coletivos ---------------- */
export type Col = (typeof DADOS.coletivos.lista)[number];
/** Começa e termina os acontecimentos do presídio. `mes` é o mês do jogo. */
export function coletivosMes(p: Prisao2, mes: number, rnd: Rnd = Math.random): { comecou: Col[]; acabou: Col[] } {
  const L = DADOS.coletivos.lista; p.coletivos ??= [];
  const acabou = p.coletivos.filter(c => c.ate <= mes).map(c => L.find(x => x.id === c.id)!).filter(Boolean);
  p.coletivos = p.coletivos.filter(c => c.ate > mes); const comecou: Col[] = [];
  const u = UNIDADES[unidadeDe(p)];
  for (const c of L) if ((c as Col & { mes_do_ano?: number }).mes_do_ano === mes % 12 && !p.coletivos.some(x => x.id === c.id)) { p.coletivos.push({ id: c.id, ate: mes + c.dur[1] }); comecou.push(c); }
  if (rnd() < DADOS.coletivos.chance_mes) {
    const ok = L.filter(c => c.peso > 0 && !p.coletivos!.some(x => x.id === c.id) && (!(c as Col & { sanitaria_max?: number }).sanitaria_max || u.sanitaria <= (c as Col & { sanitaria_max?: number }).sanitaria_max!));
    const tot = ok.reduce((s, c) => s + c.peso, 0); let r = rnd() * tot;
    for (const c of ok) { r -= c.peso; if (r < 0) { const d = c.dur[0] + Math.floor(rnd() * (c.dur[1] - c.dur[0] + 1)); p.coletivos.push({ id: c.id, ate: mes + d }); comecou.push(c); break; } }
  }
  return { comecou, acabou };
}
/** Junta os efeitos de tudo que tá rolando no presídio. */
export function efeitoColetivo(p: Prisao2): Record<string, unknown> {
  const fx: Record<string, unknown> = { preco: {} };
  for (const c of p.coletivos || []) {
    const C = DADOS.coletivos.lista.find(x => x.id === c.id); if (!C) continue;
    for (const [k, v] of Object.entries(C.fx)) {
      if (k === 'preco') for (const [i, m] of Object.entries(v as Record<string, number>)) (fx.preco as Record<string, number>)[i] = ((fx.preco as Record<string, number>)[i] || 1) * m;
      else if (typeof v === 'number') fx[k] = ((fx[k] as number) || 0) + v;
      else fx[k] = v;
    }
  }
  return fx;
}
/** Lotação da cela com a unidade e os coletivos. */
export function lotacaoCela(p: Prisao2, base: number): number { return Math.round(base * Math.min(1.6, superlotacao(UNIDADES[unidadeDe(p)]) / 2.2) + (((efeitoColetivo(p).lotacao as number) || 0))); }
/** A atividade tá aberta com a unidade e o que tá rolando? (oficina e escola dependem de vaga) */
export function atividadeAberta(p: Prisao2, id: string, rnd: Rnd = Math.random): boolean {
  const fx = efeitoColetivo(p), u = UNIDADES[unidadeDe(p)];
  if ((id === 'oficina' || id === 'externo') && fx.oficina === false) return false;
  if ((id === 'escola' || id === 'curso') && fx.estudo === false) return false;
  if (id === 'oficina') return rnd() < Math.min(1, u.trabalho + 0.35 + ((fx.trabalho_bonus as number) || 0));
  if (id === 'escola' || id === 'curso') return rnd() < Math.min(1, u.estudo + 0.4);
  return true;
}

/* ---------------- visitas ---------------- */
/** Chance de um visitante vir neste mês. */
export function chanceVisita(rel: number, parceira: boolean, pobre: boolean, p: Prisao2): number {
  const V = DADOS.visitas, u = UNIDADES[unidadeDe(p)], fx = efeitoColetivo(p);
  if (fx.visitas === false) return 0;
  const c = V.base * (rel / 100) * (1 - (u.distancia - 1) * V.distancia_reduz) * (pobre ? 0.7 : 1) + (parceira ? V.parceira_bonus : 0) + ((fx.visita_bonus as number) || 0);
  return clamp(c, 0, 0.95);
}

/* ---------------- volta pra rua ---------------- */
/** Como vai ser a volta: estranhamento, humor e chance extra de emprego. */
export function reintegracao(psi: Psico | undefined, mesesPreso: number, estudouMedio: boolean, cursos: number): { meses: number; humorMes: number; emprego: number; estranha: boolean } {
  const R = DADOS.reintegracao; const ad = psi?.adaptacao ?? 0; const estranha = ad >= R.adaptacao_alta || mesesPreso >= 48;
  return { meses: estranha ? R.meses_estranhamento + Math.floor(mesesPreso / 24) : 0, humorMes: estranha ? R.humor_mes : 0, emprego: (estudouMedio ? R.emprego_bonus_estudo : 0) + Math.min(3, cursos) * R.emprego_bonus_curso, estranha };
}
