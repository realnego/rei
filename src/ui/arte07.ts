/**
 * Arte dos lotes 06 (expansão, protótipo) e 07 (complemento): URLs das imagens que o jogo pede por nome.
 * Lote 06: fundos vazios 320×176, móveis com âncora, ícones 16×16, veículos de lado.
 * Lote 07: ícones 16/32 de móveis, reações, bairro e apps; objetos de vitrine; molduras; fundos de referência de conforto.
 * Sem a imagem, devolve '' e o jogo usa o emoji ou o ícone desenhado por código.
 */
const G = (o: Record<string, unknown>) => o as Record<string, string>;
const base = (k: string) => k.replace(/^.*\//, '').replace(/\.png$/, '');
const mapa = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [base(k), v]));

const FUNDOS = mapa(G(import.meta.glob('../../assets/ui/casa06/fundos/*.png', { eager: true, query: '?url', import: 'default' })));
const MOVEIS = mapa(G(import.meta.glob('../../assets/ui/casa06/moveis/*.png', { eager: true, query: '?url', import: 'default' })));
const ICO06 = mapa(G(import.meta.glob('../../assets/ui/casa06/icones/*.png', { eager: true, query: '?url', import: 'default' })));
const VEIC = mapa(G(import.meta.glob('../../assets/ui/casa06/veiculos/*.png', { eager: true, query: '?url', import: 'default' })));
const ICO07 = mapa(G(import.meta.glob('../../assets/ui/lote07/icones/*/*.png', { eager: true, query: '?url', import: 'default' })));
const PROPS = mapa(G(import.meta.glob('../../assets/ui/lote07/props/*.png', { eager: true, query: '?url', import: 'default' })));
const MOLD = mapa(G(import.meta.glob('../../assets/ui/lote07/molduras/*.png', { eager: true, query: '?url', import: 'default' })));
const REF = mapa(G(import.meta.glob('../../assets/ui/lote07/cenarios/*.png', { eager: true, query: '?url', import: 'default' })));

/** Fundo vazio de um cômodo (lote 06). */
export const fundoCasa = (id: string) => FUNDOS[id] ?? '';
/** Sprite de um móvel na cena (lote 06). */
export const spriteMovel = (s: string) => MOVEIS[s] ?? '';
/** Ícone de um desenho (id sugerido pelos lotes): 32 do lote 07 nas vitrines; 16 do lote 07, ou do lote 06, nas listas. */
export function iconeArte(id: string, tam: 16 | 32 = 16): string { return ICO07[`${id}_${tam}`] ?? ICO07[`${id}_${tam === 32 ? 16 : 32}`] ?? ICO06[id] ?? ''; }
/** Objeto grande de vitrine (lote 07), quando existe. */
export const vitrine = (id: string) => PROPS[id] ?? '';
/** Moldura decorativa (celular, galeria_geracoes). */
export const moldura = (id: string) => MOLD[id] ?? '';
/** Fundo de referência de um nível de conforto (casa_simples/arrumada/caprichada): ilustra o nível, não prova posse. */
export const referenciaConforto = (id: string) => REF[id] ?? '';
/** Veículo de lado (lote 06) e o ícone dele. */
export const veiculo = (id: string) => VEIC[id] ?? '';
/** Quais imagens existem, pra validação nos testes. */
export const INVENTARIO_ARTE = { fundos: Object.keys(FUNDOS), moveis: Object.keys(MOVEIS), icones06: Object.keys(ICO06), icones07: Object.keys(ICO07), props: Object.keys(PROPS), molduras: Object.keys(MOLD), referencias: Object.keys(REF), veiculos: Object.keys(VEIC) };
