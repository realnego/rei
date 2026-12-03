/**
 * Biblioteca de ícones da interface em pixel art (12×12, mesmo formato e paleta de data/arte_pixel.json → PXI).
 * Cada ícone é montado com formas simples e ganha contorno preto automático, pra todos terem a mesma
 * proporção, contorno e luz. O jogo amplia 2× com suavização de canto (pxIcon).
 * Paleta: k contorno, w branco, r/R vermelho, y/Y amarelo, g/G verde, b/B azul, p/P roxo, o laranja,
 * n/N marrom, s/S cinza, l claro, e pele.
 * Design: prompt "Visual 2.0", parte 5.
 */
type Grade = string[][];
const N = 12;
const nova = (): Grade => Array.from({ length: N }, () => new Array(N).fill('.'));
const ok = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N;
const p = (g: Grade, x: number, y: number, c: string) => { x = Math.round(x); y = Math.round(y); if (ok(x, y)) g[y][x] = c; };
const ret = (g: Grade, x: number, y: number, w: number, h: number, c: string) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) p(g, i, j, c); };
const disco = (g: Grade, cx: number, cy: number, r: number, c: string) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) p(g, x, y, c); };
const linha = (g: Grade, x0: number, y0: number, x1: number, y1: number, c: string) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) p(g, Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c); };
/** Contorno preto em volta de tudo que foi pintado (vizinhança de 4). */
function contorno(g: Grade): Grade {
  const o = g.map(r => [...r]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => ok(x + dx, y + dy) && g[y + dy][x + dx] !== '.' && g[y + dy][x + dx] !== 'k')) o[y][x] = 'k';
  return o;
}
const fim = (g: Grade) => contorno(g).map(r => r.join(''));
const rosto = (boca: 'feliz' | 'ok' | 'triste') => { const g = nova(); disco(g, 5.5, 5.5, 4.6, 'y'); p(g, 4, 4, 'k'); p(g, 7, 4, 'k'); p(g, 3, 3, 'w');
  if (boca === 'feliz') { linha(g, 3, 7, 4, 8, 'k'); linha(g, 5, 8, 6, 8, 'k'); linha(g, 7, 8, 8, 7, 'k'); }
  else if (boca === 'ok') linha(g, 4, 7, 7, 7, 'k'); else { linha(g, 3, 8, 4, 7, 'k'); linha(g, 5, 7, 6, 7, 'k'); linha(g, 7, 7, 8, 8, 'k'); }
  return g; };

/** Os ícones novos (nome → 12 linhas de 12 caracteres). */
export function iconesUI(): Record<string, string[]> {
  const I: Record<string, Grade> = {};
  let g: Grade;
  g = nova(); for (let y = 1; y <= 4; y++) ret(g, 6 - y, y, y * 2, 1, 'R'); ret(g, 2, 5, 8, 6, 'l'); ret(g, 5, 7, 2, 4, 'n'); p(g, 3, 6, 'b'); p(g, 8, 6, 'b'); I.casa = g;
  g = nova(); ret(g, 1, 4, 10, 7, 'o'); ret(g, 1, 4, 10, 1, 'R'); linha(g, 6, 0, 6, 3, 'S'); ret(g, 7, 0, 3, 2, 'r'); ret(g, 5, 8, 2, 3, 'n'); p(g, 3, 6, 'b'); p(g, 8, 6, 'b'); I.escola = g;
  g = nova(); for (let y = 3; y <= 7; y++) { const w = 9 - Math.abs(y - 5) * 4; ret(g, 6 - Math.ceil(w / 2), y, w, 1, 'P'); } ret(g, 4, 7, 4, 2, 'P'); linha(g, 9, 5, 9, 8, 'y'); p(g, 9, 9, 'y'); I.faculdade = g;
  g = nova(); disco(g, 3, 3, 1.5, 'e'); disco(g, 8, 3, 1.5, 'e'); ret(g, 1, 5, 4, 5, 'b'); ret(g, 7, 5, 4, 5, 'r'); disco(g, 5.5, 6, 1, 'e'); ret(g, 5, 8, 2, 3, 'g'); I.familia = g;
  g = nova(); for (const [cx, cy, r, c] of [[3.5, 4, 2.2, 'p'], [7.5, 4, 2.2, 'p']] as [number, number, number, string][]) disco(g, cx, cy, r, c); for (let y = 5; y <= 10; y++) ret(g, 1 + (y - 5), y, 10 - (y - 5) * 2, 1, 'p'); p(g, 3, 3, 'w'); I.amor = g;
  g = nova(); ret(g, 0, 5, 6, 3, 'e'); ret(g, 6, 4, 6, 3, 'n'); ret(g, 4, 5, 4, 2, 'e'); p(g, 5, 7, 'e'); I.amizade = g;
  g = nova(); ret(g, 2, 1, 8, 6, 'b'); for (let y = 7; y <= 10; y++) ret(g, 2 + (y - 6), y, 8 - (y - 6) * 2, 1, 'b'); linha(g, 4, 5, 5, 6, 'w'); linha(g, 6, 5, 8, 3, 'w'); I.confianca = g;
  g = nova(); ret(g, 1, 4, 3, 4, 'S'); for (let x = 4; x <= 9; x++) ret(g, x, 4 - (x - 4) / 2, 1, 4 + (x - 4), 'o'); p(g, 10, 5, 'w'); I.reputacao = g;
  g = nova(); linha(g, 5, 1, 5, 9, 'Y'); ret(g, 1, 2, 10, 1, 'Y'); ret(g, 0, 5, 4, 1, 'y'); ret(g, 7, 5, 4, 1, 'y'); linha(g, 1, 3, 0, 4, 'Y'); linha(g, 3, 3, 3, 4, 'Y'); linha(g, 8, 3, 7, 4, 'Y'); linha(g, 10, 3, 10, 4, 'Y'); ret(g, 3, 10, 5, 1, 'Y'); I.justica = g;
  g = nova(); disco(g, 5.5, 6.5, 4.5, 'l'); disco(g, 5.5, 6.5, 2.6, 'o'); p(g, 5, 5, 'g'); p(g, 6, 7, 'g'); I.comida = g;
  g = nova(); ret(g, 1, 5, 8, 5, 'b'); ret(g, 2, 6, 3, 1, 'w'); disco(g, 9, 2, 1.4, 'l'); p(g, 6, 2, 'l'); p(g, 10, 5, 'l'); I.higiene = g;
  g = nova(); ret(g, 1, 1, 10, 8, 'y'); ret(g, 2, 2, 8, 3, 'b'); ret(g, 1, 6, 10, 1, 'o'); p(g, 2, 7, 'w'); p(g, 9, 7, 'w'); disco(g, 3, 9.5, 1.2, 'S'); disco(g, 8, 9.5, 1.2, 'S'); I.onibus = g;
  g = nova(); ret(g, 3, 3, 6, 3, 'r'); ret(g, 4, 4, 4, 2, 'b'); ret(g, 1, 6, 10, 3, 'r'); p(g, 1, 7, 'y'); p(g, 10, 7, 'w'); disco(g, 3, 9.5, 1.2, 'S'); disco(g, 8, 9.5, 1.2, 'S'); I.carro = g;
  g = nova(); ret(g, 3, 2, 6, 9, 'b'); ret(g, 1, 2, 2, 3, 'b'); ret(g, 9, 2, 2, 3, 'b'); ret(g, 5, 2, 2, 1, 'B'); ret(g, 4, 6, 4, 1, 'w'); I.roupa = g;
  g = nova(); ret(g, 3, 0, 6, 12, 'S'); ret(g, 4, 1, 4, 8, 'b'); p(g, 5, 2, 'w'); p(g, 5, 10, 'l'); p(g, 6, 10, 'l'); I.celular = g;
  g = nova(); ret(g, 1, 1, 10, 7, 'g'); linha(g, 3, 8, 2, 10, 'g'); p(g, 3, 9, 'g'); p(g, 3, 4, 'w'); p(g, 6, 4, 'w'); p(g, 9, 4, 'w'); I.msg = g;
  g = nova(); linha(g, 5, 1, 5, 8, 'p'); linha(g, 9, 0, 9, 7, 'p'); ret(g, 5, 0, 5, 2, 'p'); disco(g, 3.5, 8.5, 1.8, 'p'); disco(g, 7.5, 7.5, 1.8, 'p'); I.musica = g;
  g = nova(); disco(g, 5.5, 5.5, 4.6, 'w'); ret(g, 5, 4, 2, 2, 'S'); p(g, 2, 6, 'S'); p(g, 9, 6, 'S'); p(g, 5, 9, 'S'); p(g, 6, 9, 'S'); p(g, 3, 2, 'S'); p(g, 8, 2, 'S'); I.bola = g;
  g = nova(); linha(g, 5, 0, 5, 3, 'y'); ret(g, 4, 1, 3, 1, 'y'); ret(g, 4, 3, 3, 3, 'l'); for (let y = 5; y <= 6; y++) ret(g, 4 - (y - 5) * 2, y, 3 + (y - 5) * 4, 1, 'R'); ret(g, 2, 7, 8, 4, 'l'); ret(g, 5, 8, 2, 3, 'n'); p(g, 3, 8, 'b'); p(g, 8, 8, 'b'); I.igreja = g;
  g = nova(); ret(g, 2, 5, 8, 2, 's'); ret(g, 0, 3, 2, 6, 'S'); ret(g, 10, 3, 2, 6, 'S'); ret(g, 2, 4, 1, 4, 'S'); ret(g, 9, 4, 1, 4, 'S'); I.halter = g;
  g = nova(); disco(g, 9, 2, 1.8, 'y'); ret(g, 0, 8, 12, 4, 'b'); for (let x = 0; x < 12; x += 3) p(g, x, 8, 'w'); for (let x = 1; x <= 7; x++) p(g, x, 4 - Math.round(Math.sin((x - 1) / 6 * Math.PI) * 2), 'r'); ret(g, 1, 4, 7, 1, 'r'); linha(g, 4, 4, 4, 9, 'n'); I.praia = g;
  g = nova(); ret(g, 2, 0, 8, 12, 'S'); for (let y = 1; y < 11; y += 2) for (let x = 3; x < 9; x += 2) p(g, x, y, 'y'); ret(g, 5, 9, 2, 3, 'n'); I.empresa = g;
  g = nova(); ret(g, 1, 2, 10, 9, 'l'); ret(g, 1, 2, 10, 3, 'r'); p(g, 3, 1, 'S'); p(g, 8, 1, 'S'); for (let y = 6; y <= 9; y += 2) for (let x = 2; x <= 9; x += 2) p(g, x, y, 'S'); p(g, 8, 8, 'r'); I.calendario = g;
  g = nova(); ret(g, 2, 1, 8, 10, 'e'); ret(g, 1, 1, 10, 1, 'n'); ret(g, 1, 10, 10, 1, 'n'); for (let y = 3; y <= 8; y += 2) ret(g, 3, y, 6, 1, 'N'); I.legado = g;
  g = nova(); disco(g, 5.5, 4, 3.8, 'g'); disco(g, 3.5, 5, 2, 'G'); disco(g, 7.5, 5, 2, 'G'); ret(g, 5, 7, 2, 4, 'n'); ret(g, 3, 10, 6, 1, 'n'); I.arvore = g;
  I.feliz = rosto('feliz'); I.neutro = rosto('ok'); I.triste = rosto('triste');
  g = nova(); for (let y = 1; y <= 10; y++) ret(g, 6 - Math.ceil(y / 2), y, Math.ceil(y / 2) * 2, 1, 'o'); linha(g, 5, 4, 5, 7, 'k'); linha(g, 6, 4, 6, 7, 'k'); p(g, 5, 9, 'k'); p(g, 6, 9, 'k'); I.alerta = g;
  g = nova(); for (const y of [2, 5, 8]) ret(g, 1, y, 10, 2, 'l'); I.menu = g;
  g = nova(); disco(g, 5.5, 5.5, 3.6, 's'); for (const [x, y] of [[5, 0], [6, 0], [5, 11], [6, 11], [0, 5], [0, 6], [11, 5], [11, 6], [1, 1], [10, 1], [1, 10], [10, 10]]) p(g, x, y, 's'); disco(g, 5.5, 5.5, 1.3, 'S'); I.ajustes = g;
  g = nova(); ret(g, 1, 4, 3, 4, 'l'); for (let x = 4; x <= 6; x++) ret(g, x, 4 - (x - 3), 1, 4 + (x - 3) * 2, 'l'); p(g, 8, 4, 'w'); p(g, 8, 7, 'w'); linha(g, 9, 3, 10, 5, 'w'); linha(g, 10, 6, 9, 8, 'w'); I.som = g;
  g = nova(); ret(g, 1, 4, 3, 4, 'l'); for (let x = 4; x <= 6; x++) ret(g, x, 4 - (x - 3), 1, 4 + (x - 3) * 2, 'l'); linha(g, 8, 4, 11, 7, 'r'); linha(g, 11, 4, 8, 7, 'r'); I.mudo = g;
  g = nova(); disco(g, 5.5, 5.5, 4.6, 'b'); linha(g, 1, 5, 10, 5, 'G'); disco(g, 4, 3, 1.3, 'g'); disco(g, 7.5, 7.5, 1.5, 'g'); I.cidade = g;
  g = nova(); ret(g, 2, 3, 3, 8, 'S'); ret(g, 6, 1, 4, 10, 's'); for (let y = 2; y < 10; y += 2) { p(g, 7, y, 'y'); p(g, 8, y, 'y'); } for (let y = 4; y < 10; y += 2) p(g, 3, y, 'y'); ret(g, 0, 11, 12, 1, 'S'); I.predios = g;
  g = nova(); ret(g, 1, 3, 10, 7, 'g'); ret(g, 1, 3, 10, 2, 'G'); disco(g, 5.5, 7, 1.6, 'y'); p(g, 5, 7, 'Y'); I.grana = g;
  g = nova(); ret(g, 3, 0, 6, 2, 'S'); ret(g, 2, 2, 8, 9, 'n'); ret(g, 3, 3, 6, 7, 'l'); for (let y = 4; y <= 8; y += 2) ret(g, 4, y, 4, 1, 'S'); I.ficha = g;
  return Object.fromEntries(Object.entries(I).map(([k, v]) => [k, fim(v)]));
}
/** Emoji da interface → ícone próprio (o emoji continua no Zap e nos textos de conversa). */
export const EMOJI_ICONE: Record<string, string> = {
  '💼': 'brief', '🏦': 'bank', '💵': 'cash', '💸': 'cash', '💰': 'grana', '❤️': 'heart', '😊': 'feliz', '⭐': 'star', '🔥': 'flame', '🚨': 'siren', '👮': 'siren', '⛓️': 'jail',
  '📚': 'escola', '🎓': 'faculdade', '👨‍👩‍👧': 'familia', '👪': 'familia', '💞': 'amor', '💘': 'amor', '💑': 'amor', '🤝': 'amizade', '📣': 'reputacao', '⚖️': 'justica', '🍲': 'comida', '🧼': 'higiene',
  '🚌': 'onibus', '🚗': 'carro', '👕': 'roupa', '📱': 'celular', '💬': 'msg', '🎶': 'musica', '⚽': 'bola', '⛪': 'igreja', '🏋️': 'halter', '🏖️': 'praia', '🏠': 'casa', '🏡': 'casa', '🏪': 'empresa',
  '📅': 'calendario', '🗓️': 'calendario', '🌳': 'arvore', '📜': 'legado', '⚠️': 'alerta', '📖': 'book', '🎒': 'bag', '📍': 'pin', '⏳': 'hour', '🏭': 'factory', '📺': 'tv', '🔫': 'gun', '👑': 'crown',
  '👥': 'amizade', '📰': 'tv', '🎉': 'musica', '🔎': 'justica', '🔍': 'justica', '🧾': 'ficha', '🏧': 'bank', '💳': 'cash', '🐷': 'grana', '🎒️': 'bag', '👟': 'roupa', '🧢': 'roupa', '💍': 'amor', '🍼': 'familia', '👶': 'familia', '🏥': 'heart', '🚑': 'heart', '🛵': 'carro', '🏍️': 'carro', '📦': 'bag', '🏘️': 'predios', '🪪': 'ficha', '📊': 'grana', '🗺️': 'cidade', '🛍️': 'bag', '🏢': 'empresa', '🛡️': 'confianca', '🪦': 'legado', '🕊️': 'legado',
};
