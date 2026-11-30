// Desenha um personagem do kit modular num canvas: o corpo (com o tom de pele) e as peças por cima,
// na ordem das camadas. As imagens só carregam quando são usadas (uma vez, e ficam em cache).
import { CORPOS, montar, type Ajuste } from './encaixe';

// Só os endereços entram no código; cada imagem baixa quando é usada pela primeira vez.
// As referências originais (folhas inteiras) ficam de fora.
const ENDERECOS = import.meta.glob(['../../../assets/characters/**/*.png', '!../../../assets/characters/references/**'], { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const URLS: Record<string, () => Promise<string>> = Object.fromEntries(Object.entries(ENDERECOS).map(([k, v]) => [k, () => Promise.resolve(v)]));
const cacheImg = new Map<string, Promise<HTMLImageElement>>();
const cachePele = new Map<string, Promise<HTMLCanvasElement>>();

/** O endereço de uma imagem do kit (carrega sob demanda). */
export const urlDe = (arquivo: string): Promise<string> => (URLS[`../../../assets/characters/${arquivo}`] ?? (() => Promise.reject(new Error(arquivo))))();

/** Carrega uma imagem do kit (caminho relativo a assets/characters/), uma vez só. */
export function imagem(arquivo: string): Promise<HTMLImageElement> {
  let p = cacheImg.get(arquivo);
  if (!p) {
    const carregar = URLS[`../../../assets/characters/${arquivo}`];
    p = carregar ? carregar().then(url => new Promise<HTMLImageElement>((ok, erro) => {
      const im = new Image(); im.onload = () => ok(im); im.onerror = () => erro(new Error('não carregou ' + arquivo)); im.src = url;
    })) : Promise.reject(new Error('não existe ' + arquivo));
    cacheImg.set(arquivo, p);
  }
  return p;
}

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;

/**
 * O corpo no tom de pele pedido: troca só os pixels de pele (matiz alaranjado, saturação média), mantendo
 * a luz e a sombra de cada um. Contorno, cueca, olhos e sobrancelhas (escuros ou cinzas) não mudam.
 */
export function corpoNoTom(corpoId: string, tom?: string): Promise<HTMLCanvasElement> {
  const chave = corpoId + '|' + (tom ?? '');
  let p = cachePele.get(chave);
  if (!p) {
    p = imagem(CORPOS[corpoId].arquivo).then(im => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d')!; x.drawImage(im, 0, 0);
      if (!tom) return c;
      const d = x.getImageData(0, 0, c.width, c.height), px = d.data, alvo = rgb(tom);
      // o tom base é a mediana da pele na testa
      const base = peleBase(px, c.width, CORPOS[corpoId]);
      const lb = lum(base[0], base[1], base[2]), la = lum(alvo[0], alvo[1], alvo[2]);
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        const r = px[i], g = px[i + 1], b = px[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
        if (!(r > g && g >= b * 0.9 && s > 0.22 && s < 0.9 && mx > 55)) continue;
        const k = lum(r, g, b) / lb;
        // pele clara precisa de sombra mais forte pra não ficar chapada; escura, de luz mais suave
        const f = Math.pow(k, la > lb ? 1.15 : 0.9);
        px[i] = Math.min(255, alvo[0] * f); px[i + 1] = Math.min(255, alvo[1] * f); px[i + 2] = Math.min(255, alvo[2] * f);
      }
      x.putImageData(d, 0, 0);
      return c;
    });
    cachePele.set(chave, p);
  }
  return p;
}

function peleBase(px: Uint8ClampedArray, w: number, c: (typeof CORPOS)[string]): number[] {
  const y0 = Math.round(c.ancoras.olhos * 0.45), x0 = c.ancoras.centro_x - 15, v: number[][] = [];
  for (let y = y0; y < y0 + 12; y++) for (let x = x0; x < x0 + 30; x++) { const i = (y * w + x) * 4; if (px[i + 3]) v.push([px[i], px[i + 1], px[i + 2]]); }
  const med = (k: number) => v.map(a => a[k]).sort((a, b) => a - b)[v.length >> 1] ?? 160;
  return [med(0), med(1), med(2)];
}

/** Acabamento: sombra de contato de cada peça no que está embaixo, e pixelização da peça pra ficar no grão do corpo. */
export interface Acabamento { sombra?: boolean; pixel?: number }
/** Uma aparência do kit: corpo, tom de pele, peças vestidas e ajustes finos. */
export interface Visual { corpo: string; tom?: string; pecas: string[]; ajustes?: Record<string, Ajuste>; ocultas?: string[]; acabamento?: Acabamento }

/** O jeito padrão de acabar as roupas (dá pra desligar por visual pra comparar no Laboratório). */
export const ACABAMENTO_PADRAO: Required<Acabamento> = { sombra: true, pixel: 2 };

/**
 * Desenha a aparência num canvas novo, do tamanho do corpo + margem (pra boné e cabelo que saem
 * da imagem do corpo). `margem` em pixels do corpo.
 * Pra roupa parecer vestida e não colada, cada peça faz uma sombra suave no que já foi desenhado
 * embaixo dela (corpo e outras roupas), nunca no fundo: a manga no braço, a barra na calça.
 */
export async function desenharVisual(v: Visual, margem = 60): Promise<HTMLCanvasElement> {
  const c = CORPOS[v.corpo], ac = { ...ACABAMENTO_PADRAO, ...(v.acabamento ?? {}) };
  const lista = montar(v.corpo, v.pecas, v.ajustes).filter(l => !v.ocultas?.includes(l.id));
  const imgs = await Promise.all(lista.map(l => l.categoria === 'corpo' ? corpoNoTom(v.corpo, v.tom) : imagem(l.arquivo)));
  const W = c.largura + margem * 2, H = c.altura + margem * 2;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!; x.imageSmoothingQuality = 'high';
  const camada = document.createElement('canvas'); camada.width = W; camada.height = H;
  const xc = camada.getContext('2d')!; xc.imageSmoothingQuality = 'high';
  const sy = Math.max(2, Math.round(c.altura * 0.007)), sx = Math.max(1, Math.round(sy * 0.35)), borra = Math.max(2, Math.round(c.altura * 0.004));
  lista.forEach((l, i) => {
    const { x: lx, y: ly, w, h, espelho } = l.lugar;
    xc.clearRect(0, 0, W, H);
    desenharNo(xc, imgs[i], margem + lx, margem + ly, w, h, !!espelho, l.categoria === 'corpo' ? 0 : ac.pixel);
    if (l.categoria !== 'corpo' && ac.sombra) {
      // a silhueta da peça, preta, borrada e um pouco pra baixo e pra direita (luz vem da esquerda, de cima)
      x.save();
      x.globalCompositeOperation = 'source-atop';
      x.globalAlpha = 0.55;
      x.filter = `blur(${borra}px) brightness(0)`;
      x.drawImage(camada, sx, sy);
      x.restore();
    }
    x.drawImage(camada, 0, 0);
  });
  return cv;
}

/** Desenha uma imagem num retângulo; com `pixel` > 1, passa por uma grade desse tamanho (grão de pixel art). */
function desenharNo(x: CanvasRenderingContext2D, im: CanvasImageSource, dx: number, dy: number, w: number, h: number, espelho: boolean, pixel: number): void {
  let fonte: CanvasImageSource = im, fw = w, fh = h;
  if (pixel > 1) {
    const p = document.createElement('canvas'); p.width = Math.max(1, Math.round(w / pixel)); p.height = Math.max(1, Math.round(h / pixel));
    const xp = p.getContext('2d')!; xp.imageSmoothingQuality = 'high'; xp.drawImage(im, 0, 0, p.width, p.height);
    fonte = p; fw = w; fh = h; x.imageSmoothingEnabled = false;
  }
  if (espelho) { x.save(); x.translate(dx + fw, dy); x.scale(-1, 1); x.drawImage(fonte, 0, 0, fw, fh); x.restore(); }
  else x.drawImage(fonte, dx, dy, fw, fh);
  x.imageSmoothingEnabled = true;
}
