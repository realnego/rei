// Onde cada peça do kit de personagens vai no corpo: regra pura, sem navegador.
// Os números estão em assets/characters/metadata/ (corpos.json, encaixe.json, pecas.json).
import CORPOS_J from '../../../assets/characters/metadata/corpos.json';
import ENCAIXE_J from '../../../assets/characters/metadata/encaixe.json';
import PECAS_J from '../../../assets/characters/metadata/pecas.json';

export type Ancora = 'topo' | 'olhos' | 'nariz' | 'boca' | 'queixo' | 'pescoco' | 'ombros' | 'peito' | 'cintura' | 'quadril' | 'virilha' | 'pulsos' | 'joelhos' | 'tornozelos' | 'pes';
export type Medida = 'cabeca' | 'pescoco' | 'tronco' | 'quadril';

/** Um corpo base: a imagem, os pontos de ancoragem (y em pixels da imagem; centro_x) e as medidas. */
export interface Corpo {
  arquivo: string; largura: number; altura: number; faixa: string; sexo: string; provisorio?: boolean; nota?: string;
  ancoras: Record<Ancora, number> & { centro_x: number };
  medidas: Record<Medida, number>;
}
/** Como uma categoria se encaixa. Ver a nota em encaixe.json. */
export interface Regra {
  modo: 'largura' | 'altura';
  medida?: Medida; fator?: number; ancora?: Ancora;
  de?: Ancora; ate?: Ancora; extra?: number;
  alinhar?: 'topo' | 'centro' | 'fundo';
  /** dx em fração da medida (modo largura) ou da largura do corpo (modo altura); dy em fração da altura do corpo. */
  dx?: number; dy?: number;
  /** Uma peça por lado (tênis): a segunda espelhada em dx. */
  par?: boolean;
}
/** Ajuste fino de uma peça num corpo, em pixels da imagem do corpo; escala multiplica o tamanho. */
export interface Ajuste { dx?: number; dy?: number; escala?: number; /** Sobe (+) ou desce (−) a peça na ordem das camadas. */ ordem?: number }
export interface Peca {
  id: string; categoria: string; arquivo: string; largura: number; altura: number;
  corpos: string[]; idades: string[]; status: 'ok' | 'ajuste' | 'incompativel'; nota?: string;
  origem: { folha: string; linha: number; coluna: number; caixa: number[] };
  ajuste?: Record<string, Ajuste>;
}
/** Retângulo onde a peça é desenhada, em pixels da imagem do corpo; espelho = desenhar invertida. */
export interface Lugar { x: number; y: number; w: number; h: number; espelho?: boolean }

export const CORPOS = CORPOS_J.corpos as unknown as Record<string, Corpo>;
export const TONS = CORPOS_J.tons_de_pele as string[];
export const REGRAS = ENCAIXE_J.regras as unknown as Record<string, Regra>;
export const CAMADAS = ENCAIXE_J.camadas as string[];
export const SLOTS = ENCAIXE_J.slots as Record<string, string[]>;
export const PECAS = PECAS_J.pecas as unknown as Peca[];
const POR_ID = new Map(PECAS.map(p => [p.id, p]));
export const peca = (id: string): Peca | undefined => POR_ID.get(id);

/** O slot onde a categoria fica (uma peça por slot). */
export function slotDe(categoria: string): string | undefined {
  return Object.keys(SLOTS).find(s => SLOTS[s].includes(categoria));
}

/** A ordem de desenho de uma categoria (menor = mais atrás). Categoria desconhecida vai por cima de tudo. */
export function ordemDe(categoria: string): number {
  const i = CAMADAS.indexOf(categoria);
  return i < 0 ? CAMADAS.length : i;
}

/**
 * Onde a peça vai no corpo, pela regra da categoria e pelo ajuste fino dela nesse corpo.
 * Devolve um lugar, ou dois para peças em par (o segundo espelhado). Nunca deforma: a peça só
 * muda de tamanho mantendo a proporção.
 */
export function lugarDaPeca(c: Corpo, p: Pick<Peca, 'largura' | 'altura' | 'categoria'>, regra: Regra | undefined, ajuste: Ajuste = {}): Lugar[] {
  if (!regra) return [];
  const A = c.ancoras, k = ajuste.escala ?? 1;
  let w: number, h: number, yAncora: number, dxPx: number;
  if (regra.modo === 'altura') {
    const alvo = (A[regra.ate!] - A[regra.de!]) + (regra.extra ?? 0) * c.altura;
    h = alvo * k; w = h * p.largura / p.altura;
    yAncora = A[regra.de!];
    dxPx = (regra.dx ?? 0) * c.largura;
  } else {
    w = c.medidas[regra.medida!] * (regra.fator ?? 1) * k; h = w * p.altura / p.largura;
    yAncora = A[regra.ancora!];
    dxPx = (regra.dx ?? 0) * c.medidas[regra.medida!];
  }
  const al = regra.alinhar ?? 'topo';
  const y = yAncora + (regra.dy ?? 0) * c.altura + (ajuste.dy ?? 0) - (al === 'centro' ? h / 2 : al === 'fundo' ? h : 0);
  const cx = A.centro_x + (ajuste.dx ?? 0);
  if (regra.par) {
    return [
      { x: cx - dxPx - w / 2, y, w, h },
      { x: cx + dxPx - w / 2, y, w, h, espelho: true },
    ];
  }
  return [{ x: cx + dxPx - w / 2, y, w, h }];
}

/** As peças que cabem neste corpo, por categoria (pra listas e sorteio). */
export function pecasDoCorpo(corpo: string, categoria?: string): Peca[] {
  return PECAS.filter(p => p.corpos.includes(corpo) && (!categoria || p.categoria === categoria));
}

/**
 * Monta a lista de desenho de uma aparência: o corpo e as peças vestidas, na ordem das camadas,
 * uma por slot (a última escolhida vale).
 */
export function montar(corpoId: string, ids: string[], ajustes: Record<string, Ajuste> = {}): { arquivo: string; lugar: Lugar; id: string; categoria: string; ordem: number }[] {
  const c = CORPOS[corpoId];
  if (!c) return [];
  const porSlot = new Map<string, Peca>();
  for (const id of ids) { const p = peca(id); if (p) porSlot.set(slotDe(p.categoria) ?? p.id, p); }
  const lista = [{ arquivo: c.arquivo, lugar: { x: 0, y: 0, w: c.largura, h: c.altura }, id: corpoId, categoria: 'corpo', ordem: ordemDe('corpo') }];
  for (const p of porSlot.values()) {
    const aj = { ...(p.ajuste?.[corpoId] ?? {}), ...(ajustes[p.id] ?? {}) };
    for (const lugar of lugarDaPeca(c, p, REGRAS[p.categoria], aj)) lista.push({ arquivo: p.arquivo, lugar, id: p.id, categoria: p.categoria, ordem: ordemDe(p.categoria) + (aj.ordem ?? 0) });
  }
  return lista.sort((a, b) => a.ordem - b.ordem);
}
