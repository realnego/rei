// Roupas e acessórios: o catálogo, o que está vestido, o estilo que dá e o óleo que soma.
// Regras puras (sem navegador), testadas no Node. Dados em data/equipamentos.json.
// Mochila (capacidade), arma e colete continuam no estado antigo do jogo (s.bag, s.weapon,
// s.vest); esta parte cuida das peças de roupa e dos acessórios.
import E from '../../data/equipamentos.json';

export type Slot = 'cabeca' | 'oculos' | 'pescoco' | 'camisa' | 'jaqueta' | 'relogio' | 'anel' | 'lado' | 'calca' | 'tenis';

export interface Item {
  id: string;
  nome: string;
  slot: Slot;
  marca: string;
  preco: number;
  estilo: number;
  /** Óleo a mais enquanto veste, além do da marca (corrente grossa, cravejado, molinha). */
  oleo?: number;
  visual: Record<string, unknown>;
  icone: { forma: string; cor: string; cor2?: string; padrao?: string; logo?: string; espessura?: string };
}

export interface Marca { nome: string; estilo_extra: number; oleo: number; logo?: string }

/** O guarda-roupa do jogador: o que tem e o que está vestido. */
export interface GuardaRoupa {
  tem: string[];
  veste: Partial<Record<Slot, string>>;
}

export const ITENS = E.itens as Item[];
export const MARCAS = E.marcas as Record<string, Marca>;
export const SLOTS = E.slots as { id: Slot; nome: string; ancora: [number, number] }[];

const porId = new Map(ITENS.map(i => [i.id, i]));
export const item = (id: string | undefined): Item | undefined => (id ? porId.get(id) : undefined);
export const marcaDe = (i: Item): Marca => MARCAS[i.marca] ?? MARCAS.sem;

/** O guarda-roupa de quem começa a vida: as peças iniciais, vestidas. */
export function guardaRoupaInicial(): GuardaRoupa {
  const g: GuardaRoupa = { tem: [...E.inicial], veste: {} };
  for (const id of E.inicial) { const i = item(id); if (i) g.veste[i.slot] = id; }
  return g;
}

/** Veste uma peça que a pessoa tem: a que estava no mesmo lugar continua no guarda-roupa. */
export function vestir(g: GuardaRoupa, id: string): GuardaRoupa {
  const i = item(id);
  if (!i || !g.tem.includes(id)) return g;
  return { tem: g.tem, veste: { ...g.veste, [i.slot]: id } };
}

/** Tira o que está num lugar. */
export function tirar(g: GuardaRoupa, slot: Slot): GuardaRoupa {
  const veste = { ...g.veste };
  delete veste[slot];
  return { tem: g.tem, veste };
}

/** Guarda uma peça nova (comprada ou ganha). Peça repetida não entra duas vezes. */
export function guardar(g: GuardaRoupa, id: string): GuardaRoupa {
  if (!item(id) || g.tem.includes(id)) return g;
  return { tem: [...g.tem, id], veste: g.veste };
}

/** Vende uma peça: sai do guarda-roupa e, se estiver vestida, da pessoa. */
export function desfazer(g: GuardaRoupa, id: string): GuardaRoupa {
  const veste = { ...g.veste };
  for (const k of Object.keys(veste) as Slot[]) if (veste[k] === id) delete veste[k];
  return { tem: g.tem.filter(x => x !== id), veste };
}

const vestidos = (g: GuardaRoupa): Item[] => Object.values(g.veste).map(item).filter((i): i is Item => !!i);

/** O estilo de quem veste: o da peça mais o da marca. */
export function estiloTotal(g: GuardaRoupa): number {
  return vestidos(g).reduce((s, i) => s + i.estilo + marcaDe(i).estilo_extra, 0);
}

/** O óleo de uma peça enquanto vestida: o da marca (Ciclone, SemWay) mais o extra da peça. */
export function oleoDaPeca(i: Item): number {
  return marcaDe(i).oleo + (i.oleo ?? 0);
}

/** O óleo fixo de tudo o que está vestido: soma enquanto veste, sai quando tira. */
export function oleoFixo(g: GuardaRoupa): number {
  return vestidos(g).reduce((s, i) => s + oleoDaPeca(i), 0);
}

/**
 * O óleo depois de trocar de roupa: tira o que a roupa de antes somava e põe o da de agora.
 * `aplicado` é o óleo da roupa que já está dentro de `oleo`. Fica entre 0 e 100.
 */
export function trocarOleo(oleo: number, aplicado: number, novo: number): number {
  return Math.max(0, Math.min(100, oleo - aplicado + novo));
}

/** Quanto o respeito ganho rende a mais com o estilo (1 = sem bônus). */
export function multiplicadorRespeito(estilo: number): number {
  return 1 + Math.max(0, estilo) / E.estilo_respeito_divisor;
}

/**
 * "Andar na escama" (ou tá excamando): roupa chique e no óleo ao mesmo tempo. Só marca cara não basta
 * (Mike não dá óleo), nem só ouro: precisa dos dois, nos mínimos de data/equipamentos.json.
 */
export function naEscama(g: GuardaRoupa): boolean {
  return estiloTotal(g) >= E.escama_estilo_min && oleoFixo(g) >= E.escama_oleo_min;
}

/** O interesse a mais de quem tu conhece no rolê. */
export function bonusRole(estilo: number): number {
  return Math.floor(Math.max(0, estilo) / E.estilo_role_divisor);
}


/** O que a roupa vestida muda na aparência (o desenhista junta isso ao rosto). */
export function visualDe(g: GuardaRoupa): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  for (const i of vestidos(g)) Object.assign(v, i.visual);
  // sem camisa nem jaqueta: sem roupa de cima definida (o desenhista usa a sorteada)
  return v;
}
