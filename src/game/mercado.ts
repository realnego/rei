/**
 * Marketplace ampliado (lote 07): usados de casa, eletrônicos, roupas, calçados, acessórios e veículos.
 * Os anúncios saem dos catálogos reais (sem item inventado), fixos no mês: a tela pode redesenhar sem mudar nada
 * nem gastar sorteio do jogo. Filtro por categoria e busca sem acento. Puro: o jogo passa os catálogos e a posse.
 * Dados: `marketplace` em data/celular.json.
 */
import D from '../../data/celular.json';

export type Cat = 'casa' | 'eletronicos' | 'roupas' | 'calcados' | 'acessorios' | 'veiculos';
/** Um anúncio. `ref` = id no catálogo (móvel, peça) ou índice do veículo; `q` = qualidade do móvel. */
export interface Oferta { id: string; cat: Cat; ref: string; q?: number; e: number; pct: number }
/** O que pode aparecer à venda: móveis, peças de roupa vendidas em loja (com o lugar do corpo) e veículos (índice e preço). */
export interface Fontes { casa: string[]; roupas: { id: string; slot: string }[]; veiculos: { i: number; c: number }[] }
interface CatDef { n: string; ic: string; ofertas: number; desconto: [number, number]; estado: [number, number] }
const M = D.marketplace as unknown as {
  cats: Record<Cat, CatDef>; eletronicos: string[]; slots: Record<'roupas' | 'calcados' | 'acessorios', string[]>;
  roupa_mult: number; roupa_teto: number; veiculo_preco_max: number; veiculo_idade_min: number; nome_veiculo: Record<string, string>; sprite_veiculo: Record<string, string>;
};
export const MKT = M;
export const CATS = Object.keys(M.cats) as Cat[];

/** Gerador fixo por mês e categoria. */
function rndDe(sd: number): () => number { let a = sd >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Categoria de uma peça de roupa pelo lugar do corpo. */
export function catDaPeca(slot: string): Cat | null { for (const c of ['roupas', 'calcados', 'acessorios'] as const) if (M.slots[c].includes(slot)) return c; return null; }
/** Categoria de um móvel: eletrônico ou casa. */
export const catDoMovel = (k: string): Cat => M.eletronicos.includes(k) ? 'eletronicos' : 'casa';

/** Os anúncios do mês: de cada categoria, alguns itens diferentes do catálogo, com estado e desconto. */
export function ofertasDoMes(mes: number, F: Fontes): Oferta[] {
  const pools: Record<Cat, string[]> = { casa: [], eletronicos: [], roupas: [], calcados: [], acessorios: [], veiculos: [] };
  for (const k of F.casa) pools[catDoMovel(k)].push(k);
  for (const r of F.roupas) { const c = catDaPeca(r.slot); if (c) pools[c].push(r.id); }
  for (const v of F.veiculos) if (v.c <= M.veiculo_preco_max) pools.veiculos.push(String(v.i));
  const out: Oferta[] = [];
  CATS.forEach((cat, ci) => {
    const C = M.cats[cat], pool = pools[cat]; if (!pool.length) return; const r = rndDe(mes * 977 + ci * 131 + 7); const vistos = new Set<string>();
    for (let t = 0; t < C.ofertas * 4 && vistos.size < Math.min(C.ofertas, pool.length); t++) {
      const ref = pool[Math.floor(r() * pool.length) % pool.length]; if (vistos.has(ref)) continue; vistos.add(ref);
      const e = Math.round(C.estado[0] + r() * (C.estado[1] - C.estado[0])); const pct = Math.round((C.desconto[0] + r() * (C.desconto[1] - C.desconto[0])) * 100) / 100;
      const o: Oferta = { id: `${mes}:${cat}:${ref}`, cat, ref, e, pct }; if (cat === 'casa' || cat === 'eletronicos') o.q = r() < 0.15 ? 3 : r() < 0.45 ? 2 : 1;
      out.push(o);
    }
  });
  return out;
}
/** Tira acento e caixa pra busca. */
export const normal = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
/** Filtra por categoria ('tudo' = todas) e por texto no nome (todas as palavras precisam aparecer). */
export function filtrar<T extends { cat: Cat }>(L: T[], cat: Cat | 'tudo', busca: string, nome: (x: T) => string): T[] {
  const ps = normal(busca).split(/\s+/).filter(Boolean);
  return L.filter(x => (cat === 'tudo' || x.cat === cat) && ps.every(p => normal(nome(x)).includes(p)));
}
/** Preço de venda de uma peça no Marketplace: um pouco melhor que a revenda comum, mas nunca acima do teto (sem lucro comprando e revendendo). */
export const vendaPeca = (revenda: number, precoNovo: number) => Math.max(0, Math.min(Math.round(revenda * M.roupa_mult), Math.round(precoNovo * M.roupa_teto)));
/** Nome do anúncio de um veículo pelo tipo (o anúncio não mostra marca). */
export const nomeVeiculo = (tipo: string) => M.nome_veiculo[tipo] ?? 'Veículo usado';
/** Sprite lateral do lote 06 pelo tipo do veículo. */
export const spriteVeiculo = (tipo: string) => M.sprite_veiculo[tipo] ?? '';
