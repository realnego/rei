// Roupas e acessórios: o catálogo, o que está vestido, o estilo que dá e o óleo que soma.
// Regras puras (sem navegador), testadas no Node. Dados em data/equipamentos.json.
// Mochila (capacidade), arma e colete continuam no estado antigo do jogo (s.bag, s.weapon,
// s.vest); esta parte cuida das peças de roupa e dos acessórios.
import E from '../../data/equipamentos.json';
import C2 from '../../data/catalogo_v2.json';

export type Slot = 'cabeca' | 'oculos' | 'pescoco' | 'camisa' | 'jaqueta' | 'relogio' | 'anel' | 'lado' | 'calca' | 'tenis' | 'brinco' | 'pulseira' | 'tornozeleira';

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
  /** Peça do motor novo de personagens (data/catalogo_v2.json): id no manifesto por sexo do corpo. */
  v2?: Record<string, string>;
  /** O jogador escolhe a cor (peça em cinza no motor novo); `cor` é a padrão. */
  tintavel?: boolean; cor?: string | null;
  sexo?: 'm' | 'f' | '*'; estilos?: string[]; identidade_pendente?: boolean;
  /** Cobre a parte de baixo (vestido, macacão, maiô): vestir tira a calça. */
  inteira?: boolean;
  /** Peça de baixo que já traz a parte de cima (jardineira): vestir tira a camisa. */
  cobre_cima?: boolean;
  /** Aliança (pode ser presente do casal; fica com valor sentimental). */
  alianca?: boolean;
  /** Joia: material, qualidade (1–5) e raridade. */
  joia?: boolean; material?: string; qualidade?: number; raridade?: string;
}

export interface Marca { nome: string; estilo_extra: number; oleo: number; logo?: string }

/** O guarda-roupa do jogador: o que tem e o que está vestido. */
export interface GuardaRoupa {
  tem: string[];
  veste: Partial<Record<Slot, string>>;
  /** Cor escolhida de cada peça tingível. */
  cores?: Record<string, string>;
  /** Estado de conservação (0–100) de cada peça; sem registro = nova (100). */
  estado?: Record<string, number>;
  /** Conjuntos salvos: nome → o que vai em cada lugar. */
  conjuntos?: Record<string, Partial<Record<Slot, string>>>;
}

export const ITENS = [...(E.itens as Item[]), ...((C2 as unknown as { itens: Item[] }).itens)];
/** Cores do provador pras peças tingíveis. */
export const PALETA = (C2 as unknown as { paleta: string[] }).paleta;
export const MATERIAIS = (E as unknown as { materiais: Record<string, { nome: string; revenda: number }> }).materiais;
const DESGASTE = (E as unknown as { desgaste: { roupa: number; joia: number; minimo: number } }).desgaste;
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
  const veste = { ...g.veste, [i.slot]: id };
  // peça inteira (vestido, macacão, maiô) cobre a parte de baixo: vestir uma tira a calça, e vestir calça tira a inteira
  if (i.inteira) delete veste.calca;
  if (i.slot === 'calca' && item(veste.camisa)?.inteira) delete veste.camisa;
  if (i.cobre_cima) delete veste.camisa;
  if (i.slot === 'camisa' && item(veste.calca)?.cobre_cima) delete veste.calca;
  return { ...g, veste };
}

/** Tira o que está num lugar. */
export function tirar(g: GuardaRoupa, slot: Slot): GuardaRoupa {
  const veste = { ...g.veste };
  delete veste[slot];
  return { ...g, veste };
}

/** Guarda uma peça nova (comprada ou ganha), com a cor escolhida e o estado (brechó vende usado). Repetida não entra. */
export function guardar(g: GuardaRoupa, id: string, op: { cor?: string; estado?: number } = {}): GuardaRoupa {
  if (!item(id) || g.tem.includes(id)) return g;
  const n: GuardaRoupa = { ...g, tem: [...g.tem, id] };
  if (op.cor) n.cores = { ...(g.cores ?? {}), [id]: op.cor };
  if (op.estado != null && op.estado < 100) n.estado = { ...(g.estado ?? {}), [id]: Math.max(0, Math.round(op.estado)) };
  return n;
}

/** Vende uma peça: sai do guarda-roupa e, se estiver vestida, da pessoa. */
export function desfazer(g: GuardaRoupa, id: string): GuardaRoupa {
  const veste = { ...g.veste };
  for (const k of Object.keys(veste) as Slot[]) if (veste[k] === id) delete veste[k];
  const n: GuardaRoupa = { ...g, tem: g.tem.filter(x => x !== id), veste };
  if (g.cores?.[id]) { n.cores = { ...g.cores }; delete n.cores[id]; }
  if (g.estado?.[id] != null) { n.estado = { ...g.estado }; delete n.estado[id]; }
  // conjuntos salvos esquecem a peça vendida (o resto do conjunto continua)
  if (g.conjuntos) n.conjuntos = Object.fromEntries(Object.entries(g.conjuntos).map(([k, c]) => [k, Object.fromEntries(Object.entries(c).filter(([, v]) => v !== id))]));
  return n;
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
  for (const i of vestidos(g)) {
    Object.assign(v, i.visual);
    // peça do motor novo: vai direto, com a cor escolhida (o motor antigo ignora essas chaves)
    if (i.v2) v['v2_' + i.slot] = { ...i.v2, cor: i.tintavel ? (g.cores?.[i.id] ?? i.cor ?? null) : null };
  }
  // sem camisa nem jaqueta: sem roupa de cima definida (o desenhista usa a sorteada)
  return v;
}


// ---------- joias, revenda, desgaste e conjuntos ----------
const LUGAR_JOIA = new Set<Slot>(['pescoco', 'relogio', 'anel', 'brinco', 'pulseira', 'tornozeleira']);
/** É joia ou relógio (entra no patrimônio)? As do catálogo antigo não têm a marca: vale o lugar do corpo. */
export const ehJoia = (i: Item): boolean => !!i.joia || LUGAR_JOIA.has(i.slot);
/** O material da peça (as do catálogo antigo não têm: vem pelo nome). */
export function materialDe(i: Item): string {
  if (i.material) return i.material;
  if (!LUGAR_JOIA.has(i.slot)) return 'tecido';
  const t = (i.id + ' ' + i.nome).toLowerCase();
  if (/ouro|dourad/.test(t)) return /bijuteria|folhead/.test(t) ? 'bijuteria' : 'ouro';
  if (/prata/.test(t)) return 'prata';
  if (/digital|plástic|resina/.test(t)) return 'resina';
  return 'aco';
}
/** Estado de conservação de uma peça (100 = nova). */
export const estadoDe = (g: GuardaRoupa, id: string): number => g.estado?.[id] ?? 100;
/** Quanto a peça vale na revenda: preço × fração do material × estado. `preco` converte o preço base (inflação). */
export function valorRevenda(i: Item, estado = 100, preco: (v: number) => number = v => v): number {
  const f = (MATERIAIS[materialDe(i)] ?? MATERIAIS.tecido).revenda;
  return Math.round(preco(i.preco) * f * (0.3 + 0.7 * Math.max(0, Math.min(100, estado)) / 100));
}
/** O que as joias guardadas valem (entra no patrimônio). Bijuteria quase não conta. */
export function patrimonioJoias(g: GuardaRoupa, preco: (v: number) => number = v => v): number {
  return g.tem.map(item).filter((i): i is Item => !!i && ehJoia(i)).reduce((s, i) => s + valorRevenda(i, estadoDe(g, i.id), preco), 0);
}
/** Um mês de uso: o que está vestido perde um pouco de estado (joia gasta bem menos que roupa). */
export function desgastar(g: GuardaRoupa): GuardaRoupa {
  const estado = { ...(g.estado ?? {}) };
  for (const i of vestidos(g)) estado[i.id] = Math.max(DESGASTE.minimo, Math.round((estadoDe(g, i.id) - (ehJoia(i) ? DESGASTE.joia : DESGASTE.roupa)) * 100) / 100);
  return { ...g, estado };
}
/** Salva o que está vestido como um conjunto (sobrescreve o de mesmo nome). */
export function salvarConjunto(g: GuardaRoupa, nome: string): GuardaRoupa {
  const n = nome.trim().slice(0, 24); if (!n) return g;
  return { ...g, conjuntos: { ...(g.conjuntos ?? {}), [n]: { ...g.veste } } };
}
/** Veste um conjunto: só o que a pessoa ainda tem. Não cria nem duplica peça; o que sumiu fica de fora. */
export function aplicarConjunto(g: GuardaRoupa, nome: string): { g: GuardaRoupa; faltando: string[] } {
  const c = g.conjuntos?.[nome]; if (!c) return { g, faltando: [] };
  const veste: Partial<Record<Slot, string>> = {}, faltando: string[] = [];
  for (const [slot, id] of Object.entries(c) as [Slot, string][]) { if (g.tem.includes(id) && item(id)?.slot === slot) veste[slot] = id; else faltando.push(id); }
  return { g: { ...g, veste }, faltando };
}
export function apagarConjunto(g: GuardaRoupa, nome: string): GuardaRoupa {
  if (!g.conjuntos?.[nome]) return g; const c = { ...g.conjuntos }; delete c[nome]; return { ...g, conjuntos: c };
}

/** Uma peça no provador: o que se está provando, de que loja e em que cor. */
export interface Prova { id: string; loja?: string; cor?: string }
/**
 * O guarda-roupa como ficaria com as peças do provador vestidas (só pra ver: não é gravado). As peças
 * que a pessoa já tem e o resto do que veste continuam como estão.
 */
export function provar(g: GuardaRoupa, pecas: Prova[]): GuardaRoupa {
  let t: GuardaRoupa = { ...g, tem: [...g.tem], veste: { ...g.veste }, cores: { ...(g.cores ?? {}) } };
  for (const p of pecas) { const i = item(p.id); if (!i) continue; if (!t.tem.includes(i.id)) t.tem.push(i.id); if (p.cor && i.tintavel) t.cores![i.id] = p.cor; t = vestir(t, i.id); }
  return t;
}
