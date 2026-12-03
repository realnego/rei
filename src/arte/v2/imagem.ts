/**
 * Motor de personagens v2 — operações de imagem puras (sem DOM), usadas pelo jogo, pelo laboratório e
 * pelo importador de lotes (Node). Trabalham em RGBA cru (Uint8ClampedArray, 4 bytes por pixel).
 * Documento: docs/arte/motor-personagens-v2.md.
 */

/** Uma imagem RGBA crua. */
export interface Raw { w: number; h: number; d: Uint8ClampedArray }
export type Rampa = string[];

const hexRgb = (h: string): [number, number, number] => { const n = parseInt(h.replace('#', '').slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgbHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Mistura duas cores hex (t = 0 → a, 1 → b). */
export function misturar(a: string, b: string, t: number): string { const p = hexRgb(a), q = hexRgb(b); return rgbHex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); }
/** Luminância perceptiva 0..255. */
export const luminancia = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/**
 * Rampa de cor a partir de uma cor base: do mais escuro ao mais claro, com a base no meio.
 * O escuro puxa pro vinho (sombra quente de pixel art) e o claro pro creme.
 */
export function rampaDeCor(base: string, n = 7): Rampa {
  const escuro = misturar(base, '#1a0f16', 0.72), claro = misturar(base, '#fff6e8', 0.55), out: Rampa = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1); out.push(t < 0.5 ? misturar(escuro, base, t * 2) : misturar(base, claro, (t - 0.5) * 2)); }
  return out;
}
/** A cor da rampa para uma luminância (interpolação entre as paradas). */
export function corNaRampa(r: Rampa, lum: number): [number, number, number] {
  const x = Math.max(0, Math.min(1, lum / 255)) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)), t = x - i;
  const a = hexRgb(r[i]), b = hexRgb(r[Math.min(r.length - 1, i + 1)]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
/**
 * Tinge uma camada: cada pixel visível (dentro da máscara, se houver) vira a cor da rampa na luminância dele.
 * Pixels mais claros que `ate` ficam como vieram (dente, brilho). Com `meio`, a luminância mais comum da peça
 * (a mediana) cai no meio da rampa, que é a cor escolhida: peça desenhada em cinza escuro ou claro sai na
 * mesma cor, com a sombra e o brilho dela. Com `degraus` (os cinzas exatos da arte), cada cinza vira a parada
 * correspondente da rampa. A camada vem em cinza; o alfa nunca muda. Devolve uma cópia.
 */
export function tingir(img: Raw, rampa: Rampa, mascara?: Raw | null, ate = 255, meio = false, degraus?: number[], alvo?: number[]): Raw {
  const d = new Uint8ClampedArray(img.d), pode = (i: number) => d[i + 3] !== 0 && !(mascara && mascara.d[i + 3] < 128) && luminancia(d[i], d[i + 1], d[i + 2]) <= ate;
  let med = 127.5;
  if (meio) { const h = new Uint32Array(256); let n = 0; for (let i = 0; i < d.length; i += 4) if (pode(i)) { h[Math.round(luminancia(d[i], d[i + 1], d[i + 2]))]++; n++; } let a = 0; for (let k = 0; k < 256; k++) { a += h[k]; if (a * 2 >= n) { med = Math.max(8, Math.min(247, k)); break; } } }
  const porDegrau = (L: number) => { const g = degraus!, n = g.length; if (L <= g[0]) return 0; if (L >= g[n - 1]) return 255; let k = 0; while (L > g[k + 1]) k++; return (k + (L - g[k]) / (g[k + 1] - g[k])) / (n - 1) * 255; };
  // igualar a outra pintura (ex.: a pele desenhada numa regata com a pele do corpo): cada claridade vira a do mesmo quantil do alvo
  let igual: ((L: number) => number) | null = null;
  if (alvo && alvo.length > 1) { const H = new Uint32Array(256); let n = 0; for (let i = 0; i < d.length; i += 4) if (pode(i)) { H[Math.round(luminancia(d[i], d[i + 1], d[i + 2]))]++; n++; }
    const acc = new Float64Array(256); let a = 0; for (let k = 0; k < 256; k++) { acc[k] = n ? (a + H[k] / 2) / n : 0; a += H[k]; }
    igual = L => alvo[Math.max(0, Math.min(alvo.length - 1, Math.round(acc[Math.max(0, Math.min(255, Math.round(L)))] * (alvo.length - 1))))]; }
  const ajuste = (L: number) => igual ? igual(L) : degraus && degraus.length > 1 ? porDegrau(L) : !meio ? L : L <= med ? L / med * 127.5 : 127.5 + (L - med) / (255 - med) * 127.5;
  for (let i = 0; i < d.length; i += 4) {
    if (!pode(i)) continue; // acima do teto fica como veio (ex.: dente branco na boca)
    const [r, g, b] = corNaRampa(rampa, ajuste(luminancia(d[i], d[i + 1], d[i + 2])));
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  return { w: img.w, h: img.h, d };
}

/** Tira o fundo verde chapado (#00FF00 e vizinhos) e limpa o verde que vaza na borda. */
export function tirarVerde(img: Raw): Raw {
  const d = new Uint8ClampedArray(img.d);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (g > 140 && g > r * 1.6 && g > b * 1.6) { d[i + 3] = 0; continue; }
    if (g > r && g > b && g - Math.max(r, b) > 30) d[i + 1] = Math.max(r, b); // vazamento: neutraliza o verde
  }
  return { w: img.w, h: img.h, d };
}

/** Alfa "de verdade": quase transparente vira 0, quase opaco vira 255 (pixel art não tem meio-termo). */
export function binarizarAlfa(img: Raw, corte = 128): Raw {
  const d = new Uint8ClampedArray(img.d);
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= corte ? 255 : 0;
  return { w: img.w, h: img.h, d };
}

/**
 * Reduz o mestre (ex.: 1024×1536) pra resolução do jogo, um bloco de `grade`×`grade` vira um pixel.
 * Cada bloco fica com a cor mais frequente entre os pixels opacos (cores próximas contam juntas);
 * se menos da metade do bloco é opaca, o pixel fica transparente. Não borra e não distorce.
 */
export function reduzirPorBloco(img: Raw, grade: number): Raw {
  const W = Math.floor(img.w / grade), H = Math.floor(img.h / grade), out = new Uint8ClampedArray(W * H * 4), meio = (grade * grade) / 2;
  const cont = new Map<number, number>(), soma = new Map<number, [number, number, number, number]>();
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    cont.clear(); soma.clear(); let opacos = 0;
    for (let y = 0; y < grade; y++) for (let x = 0; x < grade; x++) {
      const i = ((Y * grade + y) * img.w + X * grade + x) * 4; if (img.d[i + 3] < 128) continue; opacos++;
      const k = ((img.d[i] >> 3) << 10) | ((img.d[i + 1] >> 3) << 5) | (img.d[i + 2] >> 3);
      cont.set(k, (cont.get(k) ?? 0) + 1); const s = soma.get(k) ?? [0, 0, 0, 0]; s[0] += img.d[i]; s[1] += img.d[i + 1]; s[2] += img.d[i + 2]; s[3]++; soma.set(k, s);
    }
    if (opacos < meio) continue;
    let melhor = -1, n = -1; for (const [k, c] of cont) if (c > n) { n = c; melhor = k; }
    const s = soma.get(melhor)!, o = (Y * W + X) * 4; out[o] = s[0] / s[3]; out[o + 1] = s[1] / s[3]; out[o + 2] = s[2] / s[3]; out[o + 3] = 255;
  }
  return { w: W, h: H, d: out };
}

/** O que o importador mede numa imagem (só observa; quem decide é o relatório). */
export interface Analise {
  w: number; h: number; opacos: number; semitransparentes: number; fracSemi: number; verdes: number;
  caixa: { x: number; y: number; w: number; h: number } | null; encostaBorda: boolean; saturacaoMax: number; fracCinza: number; fracBlocosLisos: number; cores: number;
}
/** Mede tamanho, transparência, fundo verde, caixa ocupada, saturação (pra peças tingíveis) e fidelidade à grade. */
export function analisar(img: Raw, grade = 4): Analise {
  let opacos = 0, semi = 0, verdes = 0, satMax = 0, cinza = 0, x0 = img.w, y0 = img.h, x1 = -1, y1 = -1; const cores = new Set<number>();
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const i = (y * img.w + x) * 4, r = img.d[i], g = img.d[i + 1], b = img.d[i + 2], a = img.d[i + 3];
    if (a > 0 && a < 255) semi++;
    if (a === 0) continue;
    if (g > 140 && g > r * 1.6 && g > b * 1.6) { verdes++; continue; }
    opacos++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx === 0 ? 0 : (mx - mn) / mx; if (sat > satMax) satMax = sat; if (mx - mn <= 12) cinza++;
    if (cores.size < 4096) cores.add((r << 16) | (g << 8) | b);
  }
  let lisos = 0, blocos = 0;
  for (let Y = 0; Y + grade <= img.h; Y += grade) for (let X = 0; X + grade <= img.w; X += grade) {
    const i0 = (Y * img.w + X) * 4; if (img.d[i0 + 3] < 128) continue; blocos++; let igual = true;
    for (let y = 0; y < grade && igual; y++) for (let x = 0; x < grade; x++) { const i = ((Y + y) * img.w + X + x) * 4; if (Math.abs(img.d[i] - img.d[i0]) + Math.abs(img.d[i + 1] - img.d[i0 + 1]) + Math.abs(img.d[i + 2] - img.d[i0 + 2]) > 24 || img.d[i + 3] < 128) { igual = false; break; } }
    if (igual) lisos++;
  }
  const caixa = x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  return { w: img.w, h: img.h, opacos, semitransparentes: semi, fracSemi: opacos ? semi / (opacos + semi) : 0, verdes, caixa,
    encostaBorda: !!caixa && (caixa.x === 0 || caixa.y === 0 || caixa.x + caixa.w === img.w || caixa.y + caixa.h === img.h),
    saturacaoMax: satMax, fracCinza: opacos ? cinza / opacos : 0, fracBlocosLisos: blocos ? lisos / blocos : 0, cores: cores.size };
}

/** Os quantis de claridade (0..255) dos pixels visíveis (dentro da máscara): o "perfil" de uma pintura, pra igualar outra a ela. */
export function quantis(img: Raw, mascara?: Raw | null, n = 64): number[] {
  const L: number[] = [];
  for (let i = 0; i < img.d.length; i += 4) { if (img.d[i + 3] === 0 || (mascara && mascara.d[i + 3] < 128)) continue; L.push(luminancia(img.d[i], img.d[i + 1], img.d[i + 2])); }
  if (!L.length) return []; L.sort((a, b) => a - b); return Array.from({ length: n }, (_, k) => L[Math.round((k / (n - 1)) * (L.length - 1))]);
}
