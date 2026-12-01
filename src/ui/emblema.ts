/**
 * Emblemas fictícios das organizações, gerados pela identidade (id + cor). Nenhum símbolo real:
 * só formas geométricas e bichos/coisas do Recife (caranguejo do mangue, onda, sol, estrela, raio, lua).
 * Grade 16×16 no mesmo jeito dos ícones (contorno preto). Design: prompt "Visual 2.0", parte 19.
 */
export const FORMAS = ['escudo', 'circulo', 'losango', 'estandarte'] as const;
export const SIMBOLOS = ['estrela', 'raio', 'onda', 'sol', 'lua', 'caranguejo', 'losango'] as const;
type G = string[][];
const N = 16;
const hash = (t: string) => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const nova = (): G => Array.from({ length: N }, () => new Array(N).fill('.'));
const p = (g: G, x: number, y: number, c: string) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
/** Escolha determinística (a mesma facção tem sempre o mesmo emblema). */
export function escolhaEmblema(id: string): { forma: typeof FORMAS[number]; simbolo: typeof SIMBOLOS[number]; faixa: boolean } {
  const h = hash(id);
  return { forma: FORMAS[h % FORMAS.length], simbolo: SIMBOLOS[(h >>> 4) % SIMBOLOS.length], faixa: ((h >>> 9) & 1) === 1 };
}
/** A grade do emblema: c = cor da facção, d = escura, w = clara, k = contorno. */
export function gradeEmblema(id: string): string[] {
  const { forma, simbolo, faixa } = escolhaEmblema(id), g = nova();
  for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
    const dx = x - 7.5, dy = y - 7.5;
    const dentro = forma === 'circulo' ? dx * dx + dy * dy <= 42 : forma === 'losango' ? Math.abs(dx) + Math.abs(dy) <= 7.5
      : forma === 'estandarte' ? (y < 12 || Math.abs(dx) > (y - 11) * 2.2) && x > 1 && x < 14
        : y < 9 ? x > 1 && x < 14 : Math.abs(dx) <= (15 - y) * 1.05;
    if (dentro) p(g, x, y, (x + y) % 7 === 0 ? 'd' : 'c');
  }
  if (faixa) for (let x = 0; x < N; x++) if (g[4][x] !== '.') p(g, x, 4, 'd');
  const W = 'w';
  switch (simbolo) {
    case 'estrela': for (const [x, y] of [[7, 4], [8, 4], [7, 5], [8, 5], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6], [6, 7], [7, 7], [8, 7], [9, 7], [6, 8], [9, 8], [5, 9], [10, 9]]) p(g, x, y, W); break;
    case 'raio': for (const [x, y] of [[9, 3], [8, 4], [8, 5], [7, 6], [7, 7], [8, 7], [9, 7], [8, 8], [8, 9], [7, 10], [7, 11]]) p(g, x, y, W); break;
    case 'onda': for (let x = 3; x < 13; x++) { p(g, x, 7 + Math.round(Math.sin(x / 1.6) * 1.2), W); p(g, x, 10 + Math.round(Math.sin(x / 1.6 + 1) * 1.2), W); } break;
    case 'sol': for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) if ((x - 7.5) ** 2 + (y - 7.5) ** 2 <= 5) p(g, x, y, W); for (const [x, y] of [[7, 3], [8, 3], [3, 7], [12, 8], [7, 12], [8, 12], [4, 4], [11, 4], [4, 11], [11, 11]]) p(g, x, y, W); break;
    case 'lua': for (let y = 4; y <= 11; y++) for (let x = 4; x <= 11; x++) { const a = (x - 7.5) ** 2 + (y - 7.5) ** 2, b = (x - 9) ** 2 + (y - 6.5) ** 2; if (a <= 13 && b > 9) p(g, x, y, W); } break;
    case 'caranguejo': for (let x = 5; x <= 10; x++) for (let y = 7; y <= 9; y++) p(g, x, y, W); for (const [x, y] of [[3, 5], [4, 5], [3, 6], [12, 5], [11, 5], [12, 6], [4, 7], [11, 7], [4, 10], [5, 10], [10, 10], [11, 10], [6, 6], [9, 6]]) p(g, x, y, W); p(g, 6, 7, 'k'); p(g, 9, 7, 'k'); break;
    default: for (let y = 4; y <= 11; y++) for (let x = 4; x <= 11; x++) if (Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 3.5) p(g, x, y, W);
  }
  // contorno
  const o = g.map(r => [...r]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a] && g[y + b][x + a] !== '.' && g[y + b][x + a] !== 'k')) o[y][x] = 'k';
  return o.map(r => r.join(''));
}
const hex = (c: string, t: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const cache = new Map<string, string>();
/** A imagem do emblema (dataURL 32×32, 2× a grade). */
export function emblemaURL(id: string, cor: string): string {
  const k = id + cor; const c0 = cache.get(k); if (c0) return c0;
  if (typeof document === 'undefined') return '';
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const x = cv.getContext('2d')!;
  const P: Record<string, string> = { c: hex(cor, 0), d: hex(cor, -0.4), w: hex(cor, 0.85), k: '#0b0a0d' };
  gradeEmblema(id).forEach((r, j) => [...r].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(i * 2, j * 2, 2, 2); } }));
  const u = cv.toDataURL(); cache.set(k, u); return u;
}
