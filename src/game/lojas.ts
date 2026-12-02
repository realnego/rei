/**
 * Lojas de roupa, calçado, relógio e joia dentro da loja do jogo. Regras puras: que peças cada loja
 * vende (por lugar do corpo, marca, estilo e material), o estoque do mês, o preço e o estado das peças
 * usadas do brechó. Dados em data/lojas_roupa.json.
 */
import L from '../../data/lojas_roupa.json';
import type { Item } from './equipamento';

export interface Loja { id: string; nome: string; desc: string; slots: string[]; marcas?: string[]; estilos?: string[]; materiais?: string[]; mult: number; qualidade: [number, number]; estoque: number; brecho?: boolean; estado_min?: number; estado_max?: number }
export const LOJAS = (L as unknown as { lojas: Loja[] }).lojas;
export const lojaPorId = (id: string | null | undefined) => LOJAS.find(l => l.id === id);

const h = (t: string) => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };

/** O material da peça (as do catálogo antigo não têm: vem pelo nome). */
export function materialDe(i: Item): string {
  if (i.material) return i.material;
  if (!['pescoco', 'relogio', 'anel', 'brinco', 'pulseira', 'tornozeleira'].includes(i.slot)) return 'tecido';
  const t = (i.id + ' ' + i.nome).toLowerCase();
  if (/ouro|dourad/.test(t)) return /bijuteria|folhead/.test(t) ? 'bijuteria' : 'ouro';
  if (/prata/.test(t)) return 'prata';
  if (/digital|plástic|resina/.test(t)) return 'resina';
  return 'aco';
}
/** Os estilos de pessoa que usam a peça (as do catálogo antigo: pela marca e pelo tipo). */
export function estilosDe(i: Item): string[] {
  if (i.estilos?.length) return i.estilos;
  const m: Record<string, string[]> = { ciclone: ['streetwear'], semway: ['streetwear', 'elegante'], mike: ['esportivo', 'streetwear'], mangue: ['praiano', 'casual'], kebrada: ['streetwear', 'alternativo'] };
  if (m[i.marca]) return m[i.marca];
  const t = (i.id + ' ' + i.nome).toLowerCase();
  if (/social|gravata|sapato|linho|polo/.test(t)) return ['social', 'elegante'];
  if (/chinelo|praia|floral|bermuda|escuro/.test(t)) return ['praiano', 'basico'];
  if (/regata|time|esport|runner|tactel/.test(t)) return ['esportivo', 'basico'];
  if (/ouro|grossa/.test(t)) return ['streetwear', 'elegante'];
  return ['basico', 'casual', 'discreto'];
}
/** A peça é vendida nessa loja? (sexo: o corpo de quem compra; peça só de um corpo não aparece pro outro.) */
export function vende(l: Loja, i: Item, sexo?: 'm' | 'f'): boolean {
  if (!l.slots.includes(i.slot)) return false;
  if (sexo && i.sexo && i.sexo !== '*' && i.sexo !== sexo) return false;
  if (l.marcas && !l.marcas.includes(i.marca)) return false;
  if (l.materiais && !l.materiais.includes(materialDe(i))) return false;
  if (l.estilos && !estilosDe(i).some(e => l.estilos!.includes(e))) return false;
  return true;
}
/** O estoque da loja no mês: um sorteio fixo por loja e mês (volta o mesmo se abrir de novo). */
export function estoqueDoMes(l: Loja, itens: Item[], mes: number, sexo?: 'm' | 'f'): Item[] {
  const ok = itens.filter(i => vende(l, i, sexo));
  return ok.map(i => [h(`${l.id}|${mes}|${i.id}`), i] as const).sort((a, b) => a[0] - b[0]).slice(0, l.estoque).map(x => x[1]).sort((a, b) => a.preco - b.preco);
}
/** Preço base (antes da inflação) da peça nessa loja. */
export const precoNaLoja = (l: Loja, i: Item): number => Math.max(1, Math.round(i.preco * l.mult));
/** Estado da peça nessa loja: nova (100) ou usada no brechó (fixo por loja, mês e peça). */
export function estadoNaLoja(l: Loja, i: Item, mes: number): number {
  if (!l.brecho) return 100;
  const a = l.estado_min ?? 50, b = l.estado_max ?? 85;
  return Math.round(a + (b - a) * h(`${l.id}|${mes}|${i.id}|estado`));
}
