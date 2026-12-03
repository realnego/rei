/**
 * Cabelo das pessoas no motor novo: o que é herdado (genes: textura, cor natural, tendência à calvície,
 * densidade, espessura do fio, linha de implantação) separado do que é adquirido (estilo: corte, meses
 * desde o último corte, tinta, descoloração, alisamento, tranças, penteado, manutenção). Filho herda os
 * genes dos pais, nunca a tinta. Crescimento, envelhecimento (fios brancos, entradas, calvície só pra quem
 * tem tendência) e os serviços de barbearia e salão. Regras puras; dados em data/cabelos.json.
 */
import D from '../../data/cabelos.json';

export type Textura = 'liso' | 'ondulado' | 'cacheado' | 'crespo';
export type Comprimento = 'raspado' | 'curto' | 'medio' | 'longo';
/** O que vem dos pais. */
export interface Genes { tex: Textura; cor: string; calv: number; dens: number; fio: 'fino' | 'medio' | 'grosso'; linha: 'reta' | 'arredondada' | 'em_m' }
/** O que a pessoa fez no cabelo. */
export interface EstiloCabelo { corte: string | null; meses: number; tinta?: string; desc?: boolean; alis?: boolean; manut?: boolean }
export interface Corte { nome: string; tex: Textura[]; comp: Comprimento; pref: 'm' | 'f' | '*'; degrade?: boolean; trancado?: boolean; penteado?: boolean; volume?: boolean; idade_min?: number }
export interface Cor { nome: string; natural: boolean; tons: string[] }
export interface Salao { id: string; nome: string; desc: string; mult: number; servicos: string[] }
type Pesos = Record<string, number>;

const R = D as unknown as {
  cinzas: number[]; cores: Record<string, Cor>; hc_antigo: string[]; naturais_por_pele: Record<string, Pesos>; texturas_por_pele: Record<string, Pesos>;
  texturas: Record<Textura, string>; cortes: Record<string, Corte>; comprimentos: Comprimento[]; meses_para_crescer: Record<string, number>; pref_outro: number;
  genetica: { mutacao_cor: number; mutacao_textura: number; variacao: number };
  velhice: { brancos_min: number; brancos_max: number; anos_ate_branco: number; calvicie_m: number; calvicie_f: number; inicio_calvicie: number; anos_calvicie: number; estagios: [number, number, number] };
  servicos: Record<string, { nome: string; icone: string; preco: number }>; saloes: Salao[]; manutencao_mensal: number;
  chegada: { fantasia: number; loiro: number; jovem_ate: number; fator_velho: number; tranca: number; idade_min: number };
};
export const CORES_CABELO = R.cores, CORTES = R.cortes, SALOES = R.saloes, SERVICOS = R.servicos, TEXTURAS = R.texturas, MANUTENCAO_MENSAL = R.manutencao_mensal;
export const CINZAS_CABELO = R.cinzas;

const h = (t: string) => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
function sortear<T extends string>(sem: string, p: Pesos): T { const ks = Object.keys(p).filter(k => p[k] > 0); const tot = ks.reduce((a, k) => a + p[k], 0); let x = h(sem) * tot; for (const k of ks) { x -= p[k]; if (x < 0) return k as T; } return ks[ks.length - 1] as T; }
const pele = (sk: number) => String(Math.max(0, Math.min(5, Math.round(sk))));
const mix = (a: string, b: string, t: number) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); const c = [16, 8, 0].map(s => Math.round(((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * t)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
const misturarTons = (a: string[], b: string[], t: number) => a.map((c, i) => mix(c, b[i], Math.max(0, Math.min(1, t))));

/** Texturas que esse estilo de cabelo pede (o que a raiz/química permite: liso pede alisamento em quem é cacheado). */
export const cortesDaTextura = (tex: Textura[]) => Object.keys(CORTES).filter(id => CORTES[id].tex.some(t => tex.includes(t)));

/**
 * Os genes de quem já existia no jogo, fixos pela semente. A cor natural antiga (hc) é mantida quando era
 * natural; a textura puxa pouco pela pele e pelo corte antigo (o visual antigo continua reconhecível).
 */
export function genesDe(sem: string, sk: number, hc?: number, texturasPossiveis?: Textura[]): Genes {
  const antiga = hc != null ? R.hc_antigo[hc] : undefined;
  const cor = antiga && R.cores[antiga]?.natural ? antiga : sortear<string>(sem + '|cor', R.naturais_por_pele[pele(sk)]);
  const pt = { ...R.texturas_por_pele[pele(sk)] }; if (texturasPossiveis?.length) for (const k of Object.keys(pt)) if (!texturasPossiveis.includes(k as Textura)) pt[k] = 0;
  const tex = sortear<Textura>(sem + '|tex', Object.values(pt).some(v => v > 0) ? pt : R.texturas_por_pele[pele(sk)]);
  const fio = tex === 'liso' ? sortear<Genes['fio']>(sem + '|fio', { fino: 3, medio: 3, grosso: 1 }) : sortear<Genes['fio']>(sem + '|fio', { fino: 2, medio: 3, grosso: 2 });
  return { tex, cor, calv: Math.round(h(sem + '|calv') * 100) / 100, dens: Math.round((0.75 + h(sem + '|dens') * 0.5) * 100) / 100, fio, linha: sortear(sem + '|linha', { reta: 3, arredondada: 3, em_m: 2 }) };
}

/**
 * Os genes do filho: cada traço vem de um dos pais, às vezes no meio dos dois (liso + crespo pode dar
 * ondulado ou cacheado) e às vezes muda (mutação). Só genes: tinta, alisamento e descoloração não passam.
 */
export function herdar(pai: Genes, mae: Genes, sem: string): Genes {
  const G = R.genetica, de = (k: string) => (h(sem + '|' + k) < 0.5 ? pai : mae), ord: Textura[] = ['liso', 'ondulado', 'cacheado', 'crespo'];
  let tex = de('tex').tex; const a = ord.indexOf(pai.tex), b = ord.indexOf(mae.tex);
  if (Math.abs(a - b) >= 2 && h(sem + '|texm') < 0.5) tex = ord[Math.round((a + b) / 2 + (h(sem + '|texr') < 0.5 ? -0.01 : 0.01))];
  if (h(sem + '|texmut') < G.mutacao_textura) tex = ord[Math.max(0, Math.min(3, ord.indexOf(tex) + (h(sem + '|texd') < 0.5 ? -1 : 1)))];
  let cor = de('cor').cor; if (!R.cores[cor]?.natural) cor = pai.cor;
  if (h(sem + '|cormut') < G.mutacao_cor) { const nat = Object.keys(R.cores).filter(k => R.cores[k].natural); const i = nat.indexOf(cor); cor = nat[Math.max(0, Math.min(nat.length - 1, i + (h(sem + '|cord') < 0.5 ? -1 : 1)))]; }
  const v = (x: number, y: number, k: string) => Math.round(Math.max(0, Math.min(1, (x + y) / 2 + (h(sem + '|' + k) - 0.5) * 2 * G.variacao)) * 100) / 100;
  return { tex, cor, calv: v(pai.calv, mae.calv, 'calv'), dens: Math.round(Math.max(0.6, Math.min(1.3, (pai.dens + mae.dens) / 2 + (h(sem + '|dens') - 0.5) * 0.2)) * 100) / 100, fio: de('fio').fio, linha: de('linha').linha };
}

/** As texturas que a pessoa consegue usar hoje: a natural, e liso se alisou. */
export const texturasUsaveis = (g: Genes, e: EstiloCabelo): Textura[] => (e.alis && g.tex !== 'liso' ? [g.tex, 'liso'] : [g.tex]);
/** O corte serve nessa pessoa? Trança serve em qualquer textura; o resto pede a textura (natural ou alisada). */
export function corteServe(id: string, g: Genes, e: EstiloCabelo): boolean {
  const c = CORTES[id]; if (!c) return false; if (c.trancado) return true; return c.tex.some(t => texturasUsaveis(g, e).includes(t));
}

/**
 * O estilo de quem aparece no jogo pela primeira vez (fixo pela semente). Prefere o corte que equivale
 * ao do visual antigo (estiloAntigo); gênero só pesa (pref), não proíbe.
 */
export function estiloInicial(g: Genes, sexo: 'm' | 'f', idade: number, sem: string, candidatos: string[] = Object.keys(CORTES)): EstiloCabelo {
  const ok = candidatos.filter(id => corteServe(id, g, {} as EstiloCabelo) || (CORTES[id]?.trancado && h(sem + '|tr') < R.chegada.tranca));
  const p: Pesos = {}; for (const id of (ok.length ? ok : Object.keys(CORTES).filter(id => corteServe(id, g, {} as EstiloCabelo)))) { const c = CORTES[id]; p[id] = c.pref === '*' || c.pref === sexo ? 1 : R.pref_outro; }
  const corte = Object.keys(p).length ? sortear<string>(sem + '|corte', p) : null;
  const e: EstiloCabelo = { corte, meses: Math.floor(h(sem + '|meses') * 3) };
  // química e cor de quem já chega no jogo: pouca gente, e mais entre os jovens
  if (idade >= R.chegada.idade_min) {
    const K = R.chegada, jov = idade <= K.jovem_ate ? 1 : K.fator_velho, x = h(sem + '|tinta');
    if (x < K.fantasia * jov) e.tinta = sortear(sem + '|fant', { vermelho: 2, azul: 1, roxo: 1, rosa: 1, verde: 0.6 });
    else if (x < K.loiro * jov && !['loiro_claro', 'loiro_dourado'].includes(g.cor)) { e.tinta = sortear(sem + '|loiro', { loiro_platinado: 2, loiro_dourado: 2, loiro_claro: 1, acobreado: 1 }); e.desc = e.tinta === 'loiro_platinado'; }
  }
  return e;
}

/** Comprimento de um corte depois de `meses` sem cortar (só sobe; trança e penteado preso não crescem no visual). */
export function comprimentoAtual(e: EstiloCabelo): Comprimento | null {
  const c = e.corte ? CORTES[e.corte] : null; if (!c) return null; if (c.trancado || c.penteado) return c.comp;
  let i = R.comprimentos.indexOf(c.comp), m = e.meses;
  while (i < R.comprimentos.length - 1) { const precisa = R.meses_para_crescer[R.comprimentos[i]]; if (precisa == null || m < precisa) break; m -= precisa; i++; }
  return R.comprimentos[i];
}
/**
 * O corte que aparece: o escolhido, ou — se cresceu pra outro comprimento e existe arte desse comprimento
 * pra mesma textura — o mais parecido dele. Sem arte, continua o mesmo (não vira um longo genérico).
 */
export function corteVisivel(g: Genes, e: EstiloCabelo, sexo: 'm' | 'f', sem: string, disponiveis: string[] = Object.keys(CORTES)): string | null {
  if (!e.corte) return null; const c = CORTES[e.corte], comp = comprimentoAtual(e); if (!c || !comp || comp === c.comp) return e.corte;
  // o comprimento alcançado, ou o mais longo abaixo dele que tem arte pra essa textura
  let ok: string[] = [];
  for (let i = R.comprimentos.indexOf(comp); i > R.comprimentos.indexOf(c.comp) && !ok.length; i--) { const k = R.comprimentos[i]; ok = disponiveis.filter(id => CORTES[id] && CORTES[id].comp === k && !CORTES[id].trancado && !CORTES[id].penteado && corteServe(id, g, e) && CORTES[id].tex.some(t => c.tex.includes(t))); }
  if (!ok.length) return e.corte;
  const p: Pesos = {}; for (const id of ok) p[id] = (CORTES[id].pref === '*' || CORTES[id].pref === sexo ? 1 : R.pref_outro) * (CORTES[id].volume === c.volume ? 1.5 : 1);
  return sortear(sem + '|cresce|' + e.corte + '|' + CORTES[ok[0]].comp, p);
}

/** Idade dos primeiros fios brancos (fixa por pessoa). */
export const idadeBrancos = (sem: string) => Math.round(R.velhice.brancos_min + h(sem + '|brancos') * (R.velhice.brancos_max - R.velhice.brancos_min));
/** Quanto do cabelo já é branco (0 = nada, 1 = todo). */
export const fracaoBranca = (sem: string, idade: number) => Math.max(0, Math.min(1, (idade - idadeBrancos(sem)) / R.velhice.anos_ate_branco));
/**
 * Calvície: 0 nenhuma, 1 entradas, 2 parcial, 3 careca. Só avança pra quem tem tendência (genes.calv
 * acima do limite do sexo), e devagar: a maioria dos idosos continua com cabelo.
 */
export function calvicie(g: Genes, sexo: 'm' | 'f', idade: number): 0 | 1 | 2 | 3 {
  const lim = 1 - (sexo === 'f' ? R.velhice.calvicie_f : R.velhice.calvicie_m); if (g.calv < lim) return 0;
  const forca = (g.calv - lim) / (1 - lim), t = (idade - R.velhice.inicio_calvicie) / R.velhice.anos_calvicie; if (t <= 0) return 0;
  const n = t * (0.6 + forca * 1.4), [e1, e2, e3] = R.velhice.estagios; return n >= e3 ? 3 : n >= e2 ? 2 : n >= e1 ? 1 : 0;
}

/** O que o motor desenha: o corte (ou nada), os tons do cabelo e os da sobrancelha. */
export interface CabeloVisivel { corte: string | null; tons: string[]; sobrancelha: string[]; cor: string; branco: number; calvicie: number }
/**
 * O cabelo como aparece hoje: corte visível, cor (tinta ou natural), fios brancos com a idade (a tinta
 * cobre), calvície (careca tira o cabelo; parcial pede corte curto). A sobrancelha é sempre da cor natural.
 */
export function cabeloVisivel(g: Genes, e: EstiloCabelo, sexo: 'm' | 'f', idade: number, sem: string, disponiveis?: string[]): CabeloVisivel {
  const nat = R.cores[g.cor]?.tons ?? R.cores.castanho_escuro.tons, br = fracaoBranca(sem, idade);
  const branco = br < 0.5 ? misturarTons(nat, R.cores.grisalho.tons, br * 2) : misturarTons(R.cores.grisalho.tons, R.cores.branco.tons, (br - 0.5) * 2);
  const tons = e.tinta && R.cores[e.tinta] ? R.cores[e.tinta].tons : branco;
  let corte = corteVisivel(g, e, sexo, sem, disponiveis); const cv = calvicie(g, sexo, idade);
  // corte de adulto em criança: usa o mais parecido permitido pra idade (fixo pela semente) até chegar na idade
  if (corte && (CORTES[corte]?.idade_min ?? 0) > idade) {
    const c0 = CORTES[corte], ok = (disponiveis ?? Object.keys(CORTES)).filter(id => CORTES[id] && (CORTES[id].idade_min ?? 0) <= idade && CORTES[id].comp === c0.comp && !CORTES[id].trancado && corteServe(id, g, e));
    if (ok.length) corte = ok[Math.floor(h(sem + '|idade_min') * ok.length)];
  }
  if (cv >= 3) corte = null;
  else if (cv === 2 && corte && !['raspado', 'curto'].includes(CORTES[corte]?.comp ?? '')) { const curtos = (disponiveis ?? Object.keys(CORTES)).filter(id => CORTES[id] && ['raspado', 'curto'].includes(CORTES[id].comp) && !CORTES[id].trancado && corteServe(id, g, e)); if (curtos.length) corte = curtos[Math.floor(h(sem + '|calvc') * curtos.length)]; }
  return { corte, tons, sobrancelha: misturarTons(nat, R.cores.grisalho.tons, br * 0.6), cor: e.tinta ?? g.cor, branco: br, calvicie: cv };
}

/** Um mês: o cabelo cresce, a não ser que a manutenção esteja paga (aí o corte fica). */
export const crescer = (e: EstiloCabelo): EstiloCabelo => (e.manut ? { ...e, meses: 0 } : { ...e, meses: e.meses + 1 });

/** As opções de um serviço pra essa pessoa (cortes ou cores). */
export function opcoesServico(serv: string, g: Genes, e: EstiloCabelo, disponiveis: string[] = Object.keys(CORTES)): string[] {
  const c = (f: (x: Corte, id: string) => boolean) => disponiveis.filter(id => CORTES[id] && f(CORTES[id], id));
  switch (serv) {
    case 'corte': return c((x, id) => !x.trancado && !x.penteado && corteServe(id, g, e));
    case 'degrade': return c((x, id) => !!x.degrade && corteServe(id, g, e));
    case 'trancas': return c(x => !!x.trancado);
    case 'penteado': return c((x, id) => !!x.penteado && corteServe(id, g, e));
    case 'pintar': return Object.keys(R.cores).filter(k => !['grisalho', 'branco'].includes(k) || true);
    default: return [];
  }
}
/** Pintar de uma cor mais clara que a natural (ou fantasia) pede descolorir antes. */
export function precisaDescolorir(g: Genes, alvo: string): boolean {
  const L = (k: string) => { const t = R.cores[k]?.tons[3] ?? '#000000', n = parseInt(t.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
  return L(alvo) > L(g.cor) + 40;
}
/** Preço do serviço nesse salão (antes da inflação); pintar claro em cabelo escuro soma a descoloração. */
export function precoServico(s: Salao, serv: string, g?: Genes, alvo?: string, e?: EstiloCabelo): number {
  let p = (R.servicos[serv]?.preco ?? 0) * s.mult;
  if (serv === 'pintar' && g && alvo && precisaDescolorir(g, alvo) && !e?.desc) p += R.servicos.descolorir.preco * s.mult;
  return Math.round(p);
}
/** O estilo depois do serviço (sem efeito colateral: devolve um novo). `alvo` = o corte ou a cor escolhida. */
export function aplicarServico(e: EstiloCabelo, g: Genes, serv: string, alvo?: string): EstiloCabelo {
  switch (serv) {
    case 'corte': case 'degrade': case 'penteado': return alvo && CORTES[alvo] ? { ...e, corte: alvo, meses: 0 } : e;
    case 'trancas': return alvo && CORTES[alvo]?.trancado ? { ...e, corte: alvo, meses: 0 } : e;
    case 'raspar': return { ...e, corte: 'cabelo_raspado', meses: 0 };
    case 'pintar': return alvo && R.cores[alvo] ? { ...e, tinta: alvo === g.cor ? undefined : alvo, desc: e.desc || precisaDescolorir(g, alvo) } : e;
    case 'descolorir': return { ...e, tinta: 'loiro_platinado', desc: true };
    case 'alisar': return g.tex === 'liso' ? e : { ...e, alis: true };
    case 'manutencao': return { ...e, meses: 0 };
    case 'natural': { const n = { ...e }; delete n.tinta; delete n.desc; delete n.alis; return n; }
    default: return e;
  }
}

/** O que o motor sabe da pessoa pra escolher o cabelo. */
export interface QuemPenteia { sexo: 'm' | 'f'; idade: number; sem: string; sk: number; hc?: number; antigo?: string; disponiveis: string[]; equivale: (id: string) => string[]; genes?: Genes; estilo?: EstiloCabelo }
/**
 * O cabelo de qualquer pessoa: genes e estilo gravados (jogador, filhos) ou, pra quem não tem, os fixos
 * pela semente, partindo do corte do visual antigo (mesma pessoa, mesmo jeito). 'careca' antigo continua careca.
 */
export function cabeloInicialDe(q: QuemPenteia): { g: Genes; e: EstiloCabelo } {
  const doAntigo = q.antigo ? q.disponiveis.filter(id => q.equivale(id).includes('cabelo:' + q.antigo)) : [];
  const tex = [...new Set(doAntigo.flatMap(id => CORTES[id]?.trancado ? [] : CORTES[id]?.tex ?? []))];
  const g = q.genes ?? genesDe(q.sem, q.sk, q.hc, tex);
  const e = q.estilo ?? (q.antigo === 'careca' ? { corte: null, meses: 0 } : estiloInicial(g, q.sexo, q.idade, q.sem, doAntigo.length ? doAntigo : q.disponiveis));
  return { g, e };
}
export function cabeloDe(q: QuemPenteia): CabeloVisivel {
  const { g, e } = cabeloInicialDe(q);
  return cabeloVisivel(g, e, q.sexo, q.idade, q.sem, q.disponiveis);
}
