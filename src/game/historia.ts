/**
 * Minha História (lote 05, parte 4): os marcos importantes da vida do protagonista, descobertos comparando duas
 * fotos do save (antes e depois do mês ou de uma escolha). Assim nenhum ponto do jogo precisa lembrar de registrar,
 * e save antigo não ganha marco repetido: a primeira foto é tirada em silêncio. Interações pequenas não viram marco.
 * Puro. Tipos, ícones e importância emocional em data/historia.json.
 */
import D from '../../data/historia.json';

export const HISTORIA = D;
export type TipoMarco = keyof typeof D.tipos;

/** O que interessa do save pra achar marcos. Nomes, não objetos: a foto vai no save e precisa ser pequena. */
export interface FotoVida {
  eu: string; m: number;
  trampo: string; cargo?: string; nivel: number; par: string; casado: boolean; exes: string[]; filhos: string[]; mortos: string[];
  casaPropria: boolean; casa: number; veiculos: number; formacoes: string[]; preso: boolean; patrimonio: number;
  faccao: string; bonde: boolean; ja: string[];
}
/** Um marco: tipo, título, descrição curta, quem estava junto e a importância emocional. */
export interface Marco { k: TipoMarco; t: string; d: string; com?: string[]; emo: number }

const T = D.tipos as Record<string, { ic: string; t: string; emo: number; uma_vez?: boolean }>;
const mk = (k: TipoMarco, d: string, com: string[] = []): Marco => ({ k, t: T[k].t, d, emo: T[k].emo, ...(com.length ? { com } : {}) });

/**
 * Compara as fotos e devolve os marcos novos. Atualiza `b.ja` (os "só uma vez" já vividos e os degraus de patrimônio).
 * Se o protagonista mudou (morte ou bastão), não compara: só herda nada e começa a contar do zero.
 */
export function detectarMarcos(a: FotoVida | null | undefined, b: FotoVida): Marco[] {
  if (!a || a.eu !== b.eu) { b.ja = jaIniciais(b); return []; }
  const ja = new Set(a.ja), L: Marco[] = [];
  const uma = (k: TipoMarco, d: string, com: string[] = []) => { if (T[k].uma_vez) { if (ja.has(k)) return; ja.add(k); } L.push(mk(k, d, com)); };
  if (b.trampo && !a.trampo) uma('primeiro_emprego', `Primeiro trampo: ${b.cargo ? `${b.cargo}, ` : ''}${b.trampo}.`);
  else if (b.trampo && a.trampo === b.trampo && b.nivel > a.nivel) uma('promocao', b.cargo ? `Virou ${b.cargo} (${b.trampo}).` : `Subiu de cargo (${b.trampo}).`);
  if (b.trampo && a.trampo && b.m > a.m) uma('primeiro_salario', `Caiu o primeiro salário (${b.trampo}).`);
  if (b.par && b.par !== a.par) {
    if (a.exes.includes(b.par)) uma('reconciliacao', `Voltou com ${b.par}.`, [b.par]);
    else if (!ja.has('primeiro_relacionamento')) uma('primeiro_relacionamento', `Começou o primeiro namoro, com ${b.par}.`, [b.par]);
    else uma('relacionamento', `Começou a namorar ${b.par}.`, [b.par]);
  }
  if (b.par && b.par === a.par && b.casado && !a.casado) uma('casamento', `Casou com ${b.par}.`, [b.par]);
  if (a.par && a.par !== b.par && !b.mortos.includes(a.par) && b.exes.includes(a.par)) uma('separacao', `Terminou com ${a.par}.`, [a.par]);
  for (const f of b.filhos) if (!a.filhos.includes(f)) uma('filho', `Nasceu ${f}.`, [f]);
  for (const x of b.mortos) if (!a.mortos.includes(x)) uma('morte', `${x} se foi.`, [x]);
  if (b.casaPropria && !a.casaPropria) uma('casa_propria', 'Comprou a casa própria.');
  else if (b.casa !== a.casa) uma('mudanca', 'Se mudou de casa.');
  if (b.veiculos > 0 && a.veiculos === 0) uma('primeiro_veiculo', 'Comprou o primeiro veículo.');
  for (const f of b.formacoes) if (!a.formacoes.includes(f)) uma('formatura', `Se formou: ${f}.`);
  if (b.preso && !a.preso) uma('prisao', 'Foi preso.');
  if (!b.preso && a.preso) uma('liberdade', 'Saiu da cadeia.');
  for (const v of D.patrimonio) { const k = `pat:${v}`; if (b.patrimonio >= v && !ja.has(k)) { ja.add(k); L.push(mk('conquista', `Patrimônio passou de R$ ${v.toLocaleString('pt-BR')}.`)); } }
  if (a.patrimonio >= D.falencia_de && b.patrimonio <= 0 && !ja.has('falido')) { ja.add('falido'); L.push(mk('falencia', 'Perdeu tudo o que tinha juntado.')); }
  if (ja.has('falido') && b.patrimonio >= D.falencia_de) ja.delete('falido');
  if (b.faccao && !a.faccao) uma('conquista', `Entrou pra ${b.faccao}.`);
  if (b.bonde && !a.bonde) uma('conquista', 'Montou o próprio bonde.');
  b.ja = [...ja];
  return L;
}

/** Numa foto silenciosa (save antigo ou novo protagonista), o que já aconteceu não vira marco depois. */
function jaIniciais(b: FotoVida): string[] {
  const ja = new Set(b.ja ?? []);
  if (b.trampo) { ja.add('primeiro_emprego'); ja.add('primeiro_salario'); }
  if (b.par || b.exes.length) ja.add('primeiro_relacionamento');
  if (b.casaPropria) ja.add('casa_propria');
  if (b.veiculos) ja.add('primeiro_veiculo');
  for (const v of D.patrimonio) if (b.patrimonio >= v) ja.add(`pat:${v}`);
  return [...ja];
}

/** Ícone de um tipo de marco (ou de um tipo antigo da crônica da família). */
export const iconeMarco = (k: string) => T[k]?.ic ?? ({ heranca: 'grana', imovel: 'casa', negocio: 'loja', separacao: 'igreja', morte: 'igreja', evento: 'star' } as Record<string, string>)[k] ?? 'star';
/** Importância emocional de um tipo (1–3). */
export const emoMarco = (k: string) => T[k]?.emo ?? 1;

/** Linha da crônica da família que vira item da linha do tempo. */
export interface LinhaCronica { m: number; t: string; tipo: string; ger: number; ids?: string[]; d?: string; emo?: number; k?: string }
/** Um ano da linha do tempo de uma geração. */
export interface AnoHistoria { ano: number; idade: number | null; itens: LinhaCronica[] }
/** Uma geração na linha do tempo. */
export interface GeracaoHistoria { ger: number; anos: AnoHistoria[] }

/**
 * Organiza a crônica por geração (a atual primeiro) e por ano, do mais recente pro mais antigo.
 * `nascDe(ger)` dá o mês de nascimento do protagonista daquela geração (pra mostrar a idade).
 * `anoDe(m)` converte o mês do jogo em ano.
 */
export function linhaDoTempo(cr: LinhaCronica[], anoDe: (m: number) => number, nascDe: (ger: number) => number | null, filtro?: (c: LinhaCronica) => boolean): GeracaoHistoria[] {
  const porG = new Map<number, LinhaCronica[]>();
  for (const c of cr) if (!filtro || filtro(c)) porG.set(c.ger, [...(porG.get(c.ger) ?? []), c]);
  return [...porG.entries()].sort((a, b) => b[0] - a[0]).map(([ger, L]) => {
    const porA = new Map<number, LinhaCronica[]>();
    for (const c of L) { const a = anoDe(c.m); porA.set(a, [...(porA.get(a) ?? []), c]); }
    const nasc = nascDe(ger);
    return { ger, anos: [...porA.entries()].sort((a, b) => b[0] - a[0]).map(([ano, itens]) => ({ ano, idade: nasc == null ? null : Math.floor((Math.max(...itens.map(i => i.m)) - nasc) / 12), itens: itens.sort((x, y) => y.m - x.m) })) };
  });
}
