// Vitest: a ferramenta que importa a imagem de um personagem (tools/importar-arte.mjs), com uma
// imagem sintética no formato que o guia pede: fundo verde liso, corpo inteiro, compressão JPEG.
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
// @ts-expect-error a ferramenta é um script .mjs sem tipos
import { CAIXA, processar } from '../../tools/importar-arte.mjs';

/** Um boneco de 4× (cabeça, tronco, pernas) sobre verde, salvo como JPEG. */
async function boneco(): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="1000">
    <rect width="400" height="1000" fill="#00ff00"/>
    <rect x="150" y="60" width="100" height="120" fill="#6b4226"/>
    <rect x="110" y="180" width="180" height="340" fill="#b0222c"/>
    <rect x="125" y="520" width="65" height="380" fill="#5a6a80"/>
    <rect x="210" y="520" width="65" height="380" fill="#5a6a80"/>
    <rect x="115" y="900" width="80" height="40" fill="#20202a"/>
    <rect x="205" y="900" width="80" height="40" fill="#20202a"/>
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer();
}

describe('processar', () => {
  it('tira o fundo verde, corta e reduz o corpo para a altura do jogo', async () => {
    const r = await processar(await boneco(), { altura: 210 });
    expect(r.altura).toBe(210);
    expect(r.largura).toBeLessThanOrEqual(CAIXA.largura);
    expect(r.fundoSobrou).toBe(false);
    const { data, info } = await sharp(r.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual([r.largura, r.altura]);
    const alfa = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
    expect(alfa(0, 0)).toBe(0); // canto de cima: era fundo
    expect(alfa(Math.round(info.width / 2), Math.round(info.height * 0.4))).toBe(255); // tronco
    let verde = 0; // nenhum pixel visível ficou verde-chroma
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] && data[i + 1] > 200 && data[i] < 80 && data[i + 2] < 80) verde++;
    expect(verde).toBe(0);
  });

  it('acha a cabeça no topo do corpo, mais estreita que o tronco', async () => {
    const r = await processar(await boneco(), { altura: 210 });
    const [x, y, l, a] = r.cabeca;
    expect(y).toBe(0);
    expect(a).toBe(Math.round(210 / 6.5));
    expect(l).toBeLessThan(r.largura * 0.75);
    expect(x + l / 2).toBeCloseTo(r.largura / 2, -1);
  });

  it('avisa quando o fundo não é liso e a imagem inteira ficou opaca', async () => {
    const ruido = await sharp({ create: { width: 200, height: 400, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 90 } } }).png().toBuffer();
    const r = await processar(ruido, { tolerancia: 10 });
    expect(r.fundoSobrou).toBe(true);
  });
});
