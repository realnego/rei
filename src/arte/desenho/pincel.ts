// O pincel do novo desenhista: formas por curvas, rampas de cor com luz e sombra, texturas
// (xadrez, jeans) e a pixelização final. Tudo desenhado em 4× e reduzido para o pixel do jogo.

export type Ctx = CanvasRenderingContext2D;
export type Ponto = [number, number];

/** Uma forma fechada (ou aberta) feita de pontos ligados por curvas suaves, com a caixa dela. */
export interface Forma {
  p: Path2D;
  x0: number; y0: number; x1: number; y1: number;
}

/** Curva suave (Catmull-Rom) passando por todos os pontos. */
export function curva(pts: Ponto[], fechada = true, tensao = 0.5): Forma {
  const p = new Path2D(), n = pts.length;
  const at = (i: number): Ponto => fechada ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  p.moveTo(pts[0][0], pts[0][1]);
  const fim = fechada ? n : n - 1;
  for (let i = 0; i < fim; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), k = tensao / 3;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  if (fechada) p.closePath();
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  return { p, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** Pontos ao longo de uma curva suave (Catmull-Rom), mais ou menos a cada `passo`. */
export function amostrar(pts: Ponto[], passo: number): Ponto[] {
  const out: Ponto[] = [], n = pts.length, at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / passo));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}

/** Espelha os pontos no eixo vertical x = cx. */
export const espelho = (pts: Ponto[], cx: number): Ponto[] => pts.map(([x, y]) => [2 * cx - x, y]);

export function elipse(cx: number, cy: number, rx: number, ry: number, rot = 0): Forma {
  const p = new Path2D();
  p.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
  const r = Math.max(rx, ry);
  return { p, x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
}

// ---------- cor ----------

export function hexRgb(h: string): [number, number, number] {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
export function rgbHex(r: number, g: number, b: number): string {
  const c = (x: number) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
function rgbHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
/** Gira o matiz em direção a um alvo (luz puxa pro amarelo, sombra pro azul-violeta). */
function puxar(h: number, alvo: number, k: number): number {
  let d = ((alvo - h + 540) % 360) - 180;
  return h + d * k;
}

/** A rampa de um material: luz, base, sombra e sombra funda, com o matiz deslocado como na pixel art. */
export interface Rampa { luz: string; base: string; sombra: string; funda: string; contorno: string }
export function rampa(base: string, forca = 1, alvoSombra = 250, satLuz = 1.02): Rampa {
  const [h, s, l] = rgbHsl(...hexRgb(base));
  return {
    luz: hslHex(puxar(h, 50, 0.12 * forca), s * satLuz, l + 0.11 * forca),
    base,
    sombra: hslHex(puxar(h, alvoSombra, 0.1 * forca), s * 1.05, l - 0.12 * forca),
    funda: hslHex(puxar(h, alvoSombra + 5, 0.18 * forca), s * 1.0, l - 0.22 * forca),
    contorno: hslHex(puxar(h, alvoSombra === 250 ? 260 : alvoSombra, 0.25), Math.min(1, s * 0.9 + 0.1), Math.max(0.04, l * (alvoSombra === 250 ? 0.28 : 0.42))),
  };
}
export const misturar = (a: string, b: string, t: number): string => {
  const x = hexRgb(a), y = hexRgb(b);
  return rgbHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
export const alfa = (h: string, a: number): string => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };

// ---------- pintura ----------

export interface Pintura {
  /** Textura no lugar da cor base (xadrez, jeans). */
  textura?: CanvasPattern | null;
  /** 0 = luz toda da esquerda; o lado direito escurece. */
  sombraLado?: number;
  /** Sombra por dentro da borda, em pixels de 4×. */
  borda?: number;
  /** Escurece também de cima para baixo (pernas, pescoço). */
  sombraBaixo?: number;
  /** Desenha o contorno escuro. */
  contorno?: boolean;
  /** Brilho no lado da luz. */
  brilho?: number;
}

/** Pinta uma forma com volume: base, luz à esquerda, sombra à direita, sombra na borda e contorno. */
export function pintar(x: Ctx, f: Forma, r: Rampa, o: Pintura = {}): void {
  const w = f.x1 - f.x0, h = f.y1 - f.y0;
  x.save();
  x.clip(f.p);
  x.fillStyle = r.base;
  x.fillRect(f.x0 - 4, f.y0 - 4, w + 8, h + 8);
  if (o.textura) {
    x.fillStyle = o.textura;
    x.fillRect(f.x0 - 4, f.y0 - 4, w + 8, h + 8);
  }
  const lado = o.sombraLado ?? 0.55;
  const g = x.createLinearGradient(f.x0, 0, f.x1, 0);
  g.addColorStop(0, alfa(r.luz, 0.55 * (o.brilho ?? 1)));
  g.addColorStop(0.3, alfa(r.luz, 0));
  g.addColorStop(Math.max(0.31, 1 - lado * 0.75), alfa(r.sombra, 0));
  g.addColorStop(0.86, alfa(r.sombra, 0.75));
  g.addColorStop(1, alfa(r.funda, 0.85));
  x.fillStyle = g;
  x.fillRect(f.x0 - 4, f.y0 - 4, w + 8, h + 8);
  if (o.sombraBaixo) {
    const v = x.createLinearGradient(0, f.y0, 0, f.y1);
    v.addColorStop(0, alfa(r.funda, 0));
    v.addColorStop(1, alfa(r.funda, o.sombraBaixo));
    x.fillStyle = v;
    x.fillRect(f.x0 - 4, f.y0 - 4, w + 8, h + 8);
  }
  const b = o.borda ?? 10;
  if (b) {
    x.filter = `blur(${b / 2.5}px)`;
    x.lineWidth = b;
    x.strokeStyle = alfa(r.funda, 0.55);
    x.stroke(f.p);
    x.filter = 'none';
  }
  x.restore();
  if (o.contorno !== false) {
    x.lineWidth = 4.5;
    x.strokeStyle = r.contorno;
    x.stroke(f.p);
  }
}

/** Traço de dobra no pano: uma linha de sombra com um fio de luz ao lado. */
export function dobra(x: Ctx, pts: Ponto[], r: Rampa, larg = 5): void {
  const c = curva(pts, false);
  x.save();
  x.lineCap = 'round';
  x.lineWidth = larg; x.strokeStyle = alfa(r.funda, 0.7); x.stroke(c.p);
  x.translate(-larg * 0.6, -larg * 0.2);
  x.lineWidth = larg * 0.45; x.strokeStyle = alfa(r.luz, 0.5); x.stroke(c.p);
  x.restore();
}

/** Recorta: tudo o que for desenhado em seguida só aparece dentro da forma. */
export function dentro(x: Ctx, f: Forma, desenho: () => void): void {
  x.save(); x.clip(f.p); desenho(); x.restore();
}

// ---------- texturas ----------

/** Flanela xadrez: fundo, faixas largas escuras, fios finos claros. Em 4×, um quadro de `t` pixels. */
export function xadrez(x: Ctx, fundo: string, faixa: string, fio: string, t = 40, angulo = 0): CanvasPattern | null {
  const c = document.createElement('canvas');
  c.width = t; c.height = t;
  const q = c.getContext('2d')!;
  q.fillStyle = fundo; q.fillRect(0, 0, t, t);
  q.globalAlpha = 0.62; q.fillStyle = faixa;
  q.fillRect(0, t * 0.55, t, t * 0.3); q.fillRect(t * 0.55, 0, t * 0.3, t);
  q.globalAlpha = 0.45; q.fillRect(0, t * 0.1, t, t * 0.1); q.fillRect(t * 0.1, 0, t * 0.1, t);
  q.globalAlpha = 0.5; q.fillStyle = fio;
  q.fillRect(0, t * 0.38, t, 2.5); q.fillRect(t * 0.38, 0, 2.5, t);
  q.globalAlpha = 1;
  const p = x.createPattern(c, 'repeat');
  if (p && angulo) p.setTransform(new DOMMatrix().rotate(angulo));
  return p;
}

/** Jeans: sarja diagonal fina sobre a cor, com manchas mais claras (desbotado). */
export function jeans(x: Ctx, cor: string, semente = 1): CanvasPattern | null {
  const t = 32, c = document.createElement('canvas');
  c.width = t; c.height = t;
  const q = c.getContext('2d')!, r = rampa(cor);
  q.fillStyle = cor; q.fillRect(0, 0, t, t);
  q.strokeStyle = alfa(r.luz, 0.22); q.lineWidth = 1.4;
  for (let i = -t; i < t * 2; i += 5) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i + t, t); q.stroke(); }
  let s = semente * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 14; i++) { q.fillStyle = alfa(r.sombra, 0.18); q.fillRect(rnd() * t, rnd() * t, 3, 3); }
  return x.createPattern(c, 'repeat');
}

// ---------- pixelização ----------

/** Reduz o desenho de 4× para o pixel do jogo, com transparência sem meio-termo. */
export function reduzir(fonte: HTMLCanvasElement, W: number, H: number): ImageData {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  // reduz em dois passos (4× → 2× → 1×): média mais limpa do que direto
  let m: HTMLCanvasElement = fonte;
  if (fonte.width > W * 2) {
    m = document.createElement('canvas');
    m.width = W * 2; m.height = H * 2;
    const mx = m.getContext('2d')!;
    mx.imageSmoothingQuality = 'high';
    mx.drawImage(fonte, 0, 0, W * 2, H * 2);
  }
  x.drawImage(m, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H);
  for (let i = 3; i < d.data.length; i += 4) {
    const a = d.data[i];
    if (a < 110) { d.data[i] = 0; continue; }
    // desfaz a mistura com o transparente nas bordas
    const k = 255 / a;
    d.data[i - 3] = Math.min(255, d.data[i - 3] * k); d.data[i - 2] = Math.min(255, d.data[i - 2] * k); d.data[i - 1] = Math.min(255, d.data[i - 1] * k);
    d.data[i] = 255;
  }
  return d;
}

/** Limita a paleta (k-médias no espaço RGB, sobre as cores distintas com o peso de cada uma). */
export function quantizar(d: ImageData, k = 40, voltas = 7): void {
  const conta = new Map<number, number>();
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) {
    const c = (d.data[i] << 16) | (d.data[i + 1] << 8) | d.data[i + 2];
    conta.set(c, (conta.get(c) ?? 0) + 1);
  }
  const n = conta.size;
  if (n <= k) return;
  const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), W = new Float32Array(n);
  let j = 0;
  for (const [c, w] of conta) { R[j] = c >> 16; G[j] = (c >> 8) & 255; B[j] = c & 255; W[j] = w; j++; }
  // começa com cores espalhadas pelo brilho
  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => (R[a] * 3 + G[a] * 6 + B[a]) - (R[b] * 3 + G[b] * 6 + B[b]));
  const cr = new Float32Array(k), cg = new Float32Array(k), cb = new Float32Array(k);
  for (let q = 0; q < k; q++) { const i = ord[Math.floor((q + 0.5) * n / k)]; cr[q] = R[i]; cg[q] = G[i]; cb[q] = B[i]; }
  const dono = new Int32Array(n);
  const sr = new Float64Array(k), sg = new Float64Array(k), sb = new Float64Array(k), sw = new Float64Array(k);
  for (let v = 0; v < voltas; v++) {
    sr.fill(0); sg.fill(0); sb.fill(0); sw.fill(0);
    for (let i = 0; i < n; i++) {
      let best = 0, bd = 1e12;
      for (let q = 0; q < k; q++) { const a = R[i] - cr[q], b = G[i] - cg[q], e = B[i] - cb[q], dd = a * a * 3 + b * b * 4 + e * e * 2; if (dd < bd) { bd = dd; best = q; } }
      dono[i] = best; const w = W[i]; sr[best] += R[i] * w; sg[best] += G[i] * w; sb[best] += B[i] * w; sw[best] += w;
    }
    for (let q = 0; q < k; q++) if (sw[q]) { cr[q] = sr[q] / sw[q]; cg[q] = sg[q] / sw[q]; cb[q] = sb[q] / sw[q]; }
  }
  const mapa = new Map<number, number>();
  j = 0;
  for (const c of conta.keys()) { const q = dono[j++]; mapa.set(c, (Math.round(cr[q]) << 16) | (Math.round(cg[q]) << 8) | Math.round(cb[q])); }
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) {
    const m = mapa.get((d.data[i] << 16) | (d.data[i + 1] << 8) | d.data[i + 2])!;
    d.data[i] = m >> 16; d.data[i + 1] = (m >> 8) & 255; d.data[i + 2] = m & 255;
  }
}

/** Contorno de pixel art: o pixel da borda da figura escurece, puxando para a cor dele (selout). */
export function contornar(d: ImageData, forca = 0.62): void {
  const { width: W, height: H, data } = d, borda: number[] = [];
  const op = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!op(x, y)) continue;
    if (!op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1)) borda.push((y * W + x) * 4);
  }
  for (const i of borda) {
    data[i] = data[i] * (1 - forca) + 18 * forca;
    data[i + 1] = data[i + 1] * (1 - forca) + 14 * forca;
    data[i + 2] = data[i + 2] * (1 - forca) + 28 * forca;
  }
}

/** Um sorteio repetível a partir de uma semente. */
export function sorteio(semente: string): () => number {
  let h = 1779033703 ^ semente.length;
  for (let i = 0; i < semente.length; i++) { h = Math.imul(h ^ semente.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- sombra em faixas (o visual limpo das referências) ----------

let _tmp: HTMLCanvasElement | null = null;
function temp(w: number, h: number): CanvasRenderingContext2D {
  if (!_tmp) _tmp = document.createElement('canvas');
  if (_tmp.width !== w || _tmp.height !== h) { _tmp.width = w; _tmp.height = h; }
  const t = _tmp.getContext('2d')!;
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over';
  return t;
}

/** Pinta a parte da forma que a mesma forma, deslocada (dx, dy), não cobre: uma faixa na borda oposta. */
export function faixa(x: Ctx, f: Forma, cor: string | CanvasPattern, dx: number, dy: number): void {
  const t = temp(x.canvas.width, x.canvas.height);
  // só a área da forma (mais a margem do deslocamento), já no sistema de coordenadas do desenho
  const m = x.getTransform();
  t.setTransform(m);
  t.fillStyle = cor; t.fill(f.p);
  t.globalCompositeOperation = 'destination-out';
  t.translate(dx, dy); t.fill(f.p);
  const p0 = m.transformPoint(new DOMPoint(f.x0 - 8, f.y0 - 8)), p1 = m.transformPoint(new DOMPoint(f.x1 + 8, f.y1 + 8));
  const sx = Math.max(0, Math.floor(Math.min(p0.x, p1.x))), sy = Math.max(0, Math.floor(Math.min(p0.y, p1.y)));
  const sw = Math.min(t.canvas.width - sx, Math.ceil(Math.abs(p1.x - p0.x)) + 2), sh = Math.min(t.canvas.height - sy, Math.ceil(Math.abs(p1.y - p0.y)) + 2);
  if (sw > 0 && sh > 0) {
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(t.canvas, sx, sy, sw, sh, sx, sy, sw, sh);
    x.restore();
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(sx, sy, sw, sh);
  }
}

export interface Cel {
  /** Largura da faixa de luz (lado esquerdo e de cima), em pixels de 4×. */
  luz?: number;
  /** Largura da sombra (lado direito). */
  sombra?: number;
  /** Sombra de baixo. */
  baixo?: number;
  /** A sombra funda, a borda mais escura do lado direito. */
  funda?: number;
  textura?: CanvasPattern | null;
  contorno?: boolean;
}

/** Pinta com sombra em faixas de cor chapada: luz, base, sombra e sombra funda. */
export function cel(x: Ctx, f: Forma, r: Rampa, o: Cel = {}): void {
  x.fillStyle = r.base; x.fill(f.p);
  if (o.textura) { x.save(); x.clip(f.p); x.fillStyle = o.textura; x.fill(f.p); x.restore(); }
  const L = o.luz ?? 8, S = o.sombra ?? 18, B = o.baixo ?? 0, F = o.funda ?? 6;
  if (L) faixa(x, f, alfa(r.luz, o.textura ? 0.7 : 1), L, L * 0.6);
  if (S) faixa(x, f, alfa(r.sombra, o.textura ? 0.75 : 1), -S, -S * 0.15);
  if (B) faixa(x, f, alfa(r.sombra, o.textura ? 0.75 : 1), 0, -B);
  if (F) faixa(x, f, alfa(r.funda, o.textura ? 0.8 : 1), -F, -F * 0.3);
  if (o.contorno !== false) { x.lineWidth = 4.5; x.strokeStyle = r.contorno; x.stroke(f.p); }
}

/** Escreve um pixel no tamanho do jogo (para o rosto e os detalhes finos). */
export function px(d: ImageData, x: number, y: number, cor: string, a = 1): void {
  if (x < 0 || y < 0 || x >= d.width || y >= d.height) return;
  const i = (y * d.width + x) * 4, [r, g, b] = hexRgb(cor);
  d.data[i] = d.data[i] * (1 - a) + r * a; d.data[i + 1] = d.data[i + 1] * (1 - a) + g * a; d.data[i + 2] = d.data[i + 2] * (1 - a) + b * a;
  d.data[i + 3] = 255;
}
