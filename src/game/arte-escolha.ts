// Que imagem do banco de personagens vai para quem: regra pura, sem navegador, testada no Node.
// Implementa: design/arte/guia-personagens.md (banco de rostos para família e jogador).

/** Uma imagem de personagem registrada em data/arte_personagens.json. */
export interface ArteEntrada {
  arquivo: string;
  /** fixo: um personagem certo (o id é o do contato, ou chefe_<facção>); banco: sorteado. */
  tipo: 'fixo' | 'banco';
  largura: number;
  altura: number;
  /** A caixa da cabeça em pixels do jogo: x, y, largura, altura. */
  cabeca: [number, number, number, number];
  sexo?: 'm' | 'f';
  idade?: 'jovem' | 'adulto' | 'velho';
  /** Tom de pele de 0 (bem clara) a 5 (negra retinta), a mesma escala de SKIN. */
  pele?: number;
  /** Aparece como opção de rosto na criação de personagem. */
  jogador?: boolean;
  /** Um retrato desenhado à parte (quadrado), usado no lugar do recorte da cabeça do corpo. */
  retrato?: string;
}

export type Registro = Record<string, ArteEntrada>;

/** O que se sabe da pessoa para escolher a imagem dela. */
export interface Pedido {
  sexo: 'm' | 'f';
  idade: 'jovem' | 'adulto' | 'velho';
  /** Tom de pele de 0 a 5, quando a pessoa tem um. */
  pele?: number;
  /** Uma semente estável da pessoa (o id dela): a mesma pessoa sempre recebe a mesma imagem. */
  semente: string;
}

/** Um número estável a partir de um texto (FNV-1a de 32 bits). */
export function hash(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * A imagem do banco para essa pessoa: mesmo sexo e mesma faixa de idade, a pele mais próxima
 * (no máximo 1 tom de diferença). Sem nenhuma que sirva, null: a pessoa fica no desenho por código.
 */
export function escolherDoBanco(reg: Registro, p: Pedido): string | null {
  const candidatos = Object.entries(reg)
    .filter(([, e]) => e.tipo === 'banco' && e.sexo === p.sexo && (e.idade ?? 'jovem') === p.idade)
    .map(([id, e]) => ({ id, d: p.pele == null || e.pele == null ? 0 : Math.abs(e.pele - p.pele) }))
    .filter(c => c.d <= 1);
  if (!candidatos.length) return null;
  const melhor = Math.min(...candidatos.map(c => c.d));
  const ids = candidatos.filter(c => c.d === melhor).map(c => c.id).sort();
  return ids[hash(p.semente) % ids.length];
}

/** As imagens que aparecem como opção de rosto na criação de personagem, em ordem fixa. */
export function opcoesDeJogador(reg: Registro): string[] {
  return Object.entries(reg).filter(([, e]) => e.tipo === 'banco' && e.jogador).map(([id]) => id).sort();
}

/**
 * O quadrado do retrato, em pixels da imagem: a cabeça com um pouco de ombro, centrado na
 * cabeça. Lado no mínimo 48 (o retrato do desenho por código mostra 48 pixels a 2×).
 */
export function quadroDoRetrato(e: ArteEntrada): { x: number; y: number; lado: number } {
  const [cx, cy, cl, ca] = e.cabeca;
  const lado = Math.max(48, Math.ceil(Math.max(cl, ca) * 1.6));
  const x = Math.round(cx + cl / 2 - lado / 2);
  const y = Math.max(0, cy - Math.round(lado * 0.12));
  return { x, y, lado };
}
