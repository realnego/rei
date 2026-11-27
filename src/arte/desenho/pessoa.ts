// O novo desenhista de pessoas, no estilo das referências do dono (pixel art de streetwear, de
// frente): corpo magro, cabeça com ~15% da altura, ombro caído, calça reta bem larga até o chão,
// sombra em faixas chapadas, contorno fino, e o rosto feito pixel a pixel no tamanho do jogo.
// Corpo pintado em 4× (384×896) e reduzido para a caixa do jogo, 96×224.
// Implementa: design/arte/guia-personagens.md.
import {
  alfa, cel, contornar, faixa, curva, dentro, elipse, espelho, misturar, px, quantizar, rampa, reduzir,
  type Ctx, type Forma, type Ponto, type Rampa,
} from './pincel';

export const ESCALA = 4, LARG = 96, ALT = 224;
const CX = 192;
const lados = (pts: Ponto[]): [Ponto[], Ponto[]] => [pts, espelho(pts, CX)];

/** O que define a aparência. */
export interface Aparencia {
  pele: string;
  cabelo: string;
  blusa: string;
  punho: string;
  calca: string;
  sapato: string;
  sola: string;
  olhos: string;
  semente: string;
}

export const AMOSTRA: Aparencia = {
  pele: '#e3b48a',
  cabelo: '#1b1a20',
  blusa: '#55544c',
  punho: '#1f1f22',
  calca: '#1f2a4a',
  sapato: '#18171b',
  sola: '#7a5532',
  olhos: '#2a1a10',
  semente: 'amostra-2',
};

/** Faixa vertical de dobra (sombra comprida com um fio de luz do lado). */
function vinco(x: Ctx, pts: Ponto[], r: Rampa, larg: number): void {
  const c = curva(pts, false);
  x.save(); x.lineCap = 'round';
  x.lineWidth = larg; x.strokeStyle = r.sombra; x.stroke(c.p);
  x.translate(-larg * 0.9, 0); x.lineWidth = larg * 0.5; x.strokeStyle = alfa(r.luz, 0.8); x.stroke(c.p);
  x.restore();
}

/** O corpo e a roupa em 4×, sem os traços finos do rosto (esses entram no tamanho do jogo). */
export function desenharGrande(a: Aparencia): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = LARG * ESCALA; c.height = ALT * ESCALA;
  const x = c.getContext('2d')!;
  const pele = rampa(a.pele, 0.9, 15), cab = rampa(a.cabelo, 0.7), blusa = rampa(a.blusa), punho = rampa(a.punho, 0.7);
  const calca = rampa(a.calca, 0.8, 250, 0.75), sapato = rampa(a.sapato, 0.6), sola = rampa(a.sola);

  // ---- calça: duas pernas retas e largas, quase encostando
  const calcaF = curva([
    [100, 384], [94, 450], [90, 600], [88, 720], [86, 838], [124, 848], [182, 842], [182, 700], [184, 590], [192, 540],
    [200, 590], [202, 700], [202, 842], [260, 848], [298, 838], [296, 720], [294, 600], [290, 450], [284, 384],
  ], true, 0.35);
  cel(x, calcaF, calca, { luz: 10, sombra: 22, funda: 7 });
  dentro(x, calcaF, () => {
    vinco(x, [[142, 600], [140, 720], [138, 832]], calca, 6);
    vinco(x, [[246, 590], [250, 720], [252, 832]], calca, 7);
    x.fillStyle = calca.sombra; x.fill(curva([[170, 560], [182, 600], [182, 840], [170, 840]], true, 0).p);
    // costura do gancho e do bolso, em fio claro
    x.strokeStyle = alfa('#b9a072', 0.7); x.lineWidth = 2.5;
    x.stroke(curva([[192, 408], [192, 500]], false).p);
    x.stroke(curva([[108, 410], [130, 436], [150, 446]], false).p);
    x.stroke(curva([[276, 410], [254, 436], [234, 446]], false).p);
    // a barra amassando em cima do sapato
    x.fillStyle = calca.sombra;
    x.fillRect(90, 818, 96, 8); x.fillRect(198, 818, 96, 8);
  });

  // ---- sapatos robustos com sola grossa
  for (const pe of lados([[76, 852], [84, 822], [132, 810], [178, 818], [192, 848], [188, 868], [80, 868]])) {
    const s = curva(pe, true, 0.45);
    cel(x, s, sapato, { luz: 6, sombra: 16, funda: 4 });
    dentro(x, s, () => {
      x.fillStyle = alfa(sapato.luz, 0.95); x.fill(elipse((pe[0][0] + pe[4][0]) / 2 - 6, 840, 18, 6, -0.2).p);
      x.strokeStyle = alfa(sapato.luz, 0.7); x.lineWidth = 3; x.stroke(curva([[pe[1][0] + 10, 830], [pe[2][0], 822], [pe[3][0] - 8, 828]], false).p);
    });
    // sola tratorada marrom, grossa, por cima da borda do sapato
    const e0 = Math.min(pe[0][0], pe[4][0]) - 4, e1 = Math.max(pe[0][0], pe[4][0]) + 4;
    const so = curva([[e0, 856], [e1, 856], [e1, 876], [e1 - 6, 886], [e0 + 6, 886], [e0, 876]], true, 0.3);
    cel(x, so, sola, { luz: 4, sombra: 8, funda: 3 });
    dentro(x, so, () => { x.fillStyle = sola.funda; for (let i = 0; i < 7; i++) x.fillRect(e0 + 4 + i * 18, 878, 9, 8); x.fillStyle = alfa(sola.luz, 0.8); x.fillRect(e0 + 4, 858, e1 - e0 - 8, 3); });
  }

  // ---- pescoço
  const pesc = curva([[176, 150], [208, 150], [210, 196], [174, 196]], true, 0.2);
  cel(x, pesc, pele, { luz: 0, sombra: 10, funda: 0 });
  x.fillStyle = pele.sombra; x.fillRect(174, 150, 38, 22);

  // ---- mãos soltas ao lado do corpo
  for (const m of lados([[68, 466], [98, 466], [102, 486], [106, 502], [100, 510], [96, 532], [86, 544], [74, 540], [68, 522], [64, 492]])) {
    const mao = curva(m);
    cel(x, mao, pele, { luz: 6, sombra: 12, funda: 4 });
    faixa(x, mao, pele.sombra, 0, 14);
  }

  // ---- blusa folgada: mangas (atrás) e corpo
  for (const m of lados([[118, 200], [94, 212], [76, 248], [62, 310], [54, 372], [58, 420], [66, 450], [104, 452], [108, 420], [110, 360], [110, 300], [114, 246]])) {
    const manga = curva(m, true, 0.4);
    cel(x, manga, blusa, { luz: 8, sombra: 18, funda: 6 });
    dentro(x, manga, () => {
      x.strokeStyle = blusa.sombra; x.lineWidth = 6; x.lineCap = 'round';
      const e = m[0][0] < CX;
      x.stroke(curva(e ? [[72, 330], [92, 346]] : [[312, 330], [292, 346]], false).p);
      x.stroke(curva(e ? [[64, 388], [90, 402]] : [[320, 388], [294, 402]], false).p);
    });
  }
  for (const p of lados([[64, 444], [106, 446], [104, 470], [66, 468]])) cel(x, curva(p, true, 0.2), punho, { luz: 4, sombra: 10, funda: 3 });

  const corpo = curva([
    [170, 186], [140, 194], [116, 206], [106, 240], [106, 300], [106, 350], [104, 392], [192, 398], [280, 392], [278, 350],
    [278, 300], [278, 240], [268, 206], [244, 194], [214, 186], [192, 210],
  ], true, 0.4);
  cel(x, corpo, blusa, { luz: 10, sombra: 24, funda: 7, baixo: 10 });
  dentro(x, corpo, () => {
    // dobras do pano folgado
    x.lineCap = 'round';
    for (const [pts, w] of [
      [[[140, 250], [148, 320], [144, 400]], 6], [[[244, 250], [238, 320], [242, 400]], 6],
      [[[118, 370], [150, 386], [176, 390]], 5], [[[266, 370], [236, 386], [208, 390]], 5],
    ] as [Ponto[], number][]) { x.lineWidth = w; x.strokeStyle = blusa.sombra; x.stroke(curva(pts, false).p); }
    // gola em V com a camiseta por baixo
    x.fillStyle = punho.base; x.fill(curva([[168, 188], [192, 222], [216, 188], [204, 190], [192, 206], [180, 190]], true, 0.2).p);
  });

  // ---- cinto
  const cinto = curva([[100, 386], [284, 386], [284, 408], [100, 408]], true, 0);
  cel(x, cinto, rampa('#18171a', 0.6), { luz: 0, sombra: 0, funda: 0 });
  cel(x, curva([[178, 386], [206, 386], [206, 408], [178, 408]], true, 0), rampa('#b9bcc4'), { luz: 3, sombra: 6, funda: 2 });

  // ---- cabeça
  for (const ox of [152, 232]) cel(x, elipse(ox, 124, 7, 12), pele, { luz: 2, sombra: 5, funda: 2 });
  const rosto = curva([
    [192, 64], [214, 68], [228, 86], [232, 114], [229, 140], [220, 160], [206, 172], [192, 176], [178, 172],
    [164, 160], [155, 140], [152, 114], [156, 86], [170, 68],
  ], true, 0.45);
  cel(x, rosto, pele, { luz: 10, sombra: 16, funda: 5, baixo: 6 });
  dentro(x, rosto, () => {
    // maçã do rosto e queixo mais claros, sombra embaixo da franja
    x.fillStyle = alfa(pele.luz, 0.6); x.fill(elipse(170, 128, 9, 8).p);
    x.fillStyle = pele.sombra; x.fillRect(150, 90, 86, 8);
  });

  // ---- cabelo: franja reta em mechas, com volume em cima
  const cabelo = curva([
    [148, 126], [140, 98], [142, 68], [162, 46], [192, 38], [222, 44], [244, 64], [248, 98], [240, 126], [234, 100],
    [226, 102], [218, 92], [208, 102], [198, 94], [188, 104], [176, 94], [166, 102], [156, 96],
  ], true, 0.3);
  cel(x, cabelo, cab, { luz: 10, sombra: 14, funda: 5 });
  dentro(x, cabelo, () => {
    x.lineCap = 'round';
    for (const [pts, cor, w] of [
      [[[160, 60], [176, 52], [196, 50]], cab.luz, 6], [[[168, 74], [186, 66], [204, 66]], cab.luz, 5],
      [[[154, 80], [160, 92]], cab.sombra, 5], [[[180, 76], [184, 96]], cab.sombra, 5], [[[206, 76], [204, 94]], cab.sombra, 5], [[[228, 78], [226, 94]], cab.sombra, 5],
    ] as [Ponto[], string, number][]) { x.lineWidth = w; x.strokeStyle = cor; x.stroke(curva(pts, false).p); }
  });
  return c;
}

/** Os traços do rosto e das mãos, pixel a pixel no tamanho do jogo (cx 48). */
function detalhes(d: ImageData, a: Aparencia): void {
  const pele = rampa(a.pele, 0.9, 15), cab = rampa(a.cabelo, 0.7);
  const cilio = misturar(cab.contorno, '#120a08', 0.5), branco = misturar('#efe6da', a.pele, 0.15);
  const labioCima = misturar(pele.sombra, '#9a3a3a', 0.35), labioBaixo = misturar(pele.base, '#c87470', 0.35);
  const P = (x: number, y: number, c: string, al = 1) => px(d, x, y, c, al);
  // sobrancelhas
  for (let x = 41; x <= 45; x++) P(x, 27, cab.base); P(40, 28, cab.base);
  for (let x = 51; x <= 55; x++) P(x, 27, cab.base); P(56, 28, cab.base);
  // olhos: pálpebra escura de 5 em cima, íris com o brilho, cantinho em sombra
  for (const [x0, dir] of [[41, 1], [51, -1]] as [number, number][]) {
    const X = (i: number) => dir > 0 ? x0 + i : x0 + 4 - i;
    for (let i = 0; i < 5; i++) P(X(i), 29, cilio);
    P(X(4), 29, pele.funda);
    P(X(0), 30, branco); P(X(1), 30, a.olhos); P(X(2), 30, '#0c0806'); P(X(3), 30, branco); P(X(4), 30, pele.sombra);
    for (let i = 1; i < 4; i++) P(X(i), 31, pele.sombra, 0.55);
  }
  // nariz: fio de luz, coluna de sombra, narinas e a sombra embaixo
  for (let y = 31; y <= 34; y++) P(47, y, pele.luz, 0.8);
  for (let y = 32; y <= 35; y++) P(49, y, pele.sombra);
  P(46, 35, pele.funda); P(48, 35, pele.base); P(50, 35, pele.funda); P(47, 35, pele.sombra);
  for (let x = 46; x <= 49; x++) P(x, 36, pele.sombra, 0.7);
  // boca
  for (let x = 45; x <= 51; x++) P(x, 38, labioCima);
  P(47, 38, pele.contorno); P(48, 38, pele.contorno); P(49, 38, pele.contorno);
  for (let x = 46; x <= 50; x++) P(x, 39, labioBaixo);
  for (let x = 46; x <= 50; x++) P(x, 41, pele.sombra, 0.6);
  // dedos: o vão entre eles e a unha do polegar
  for (const [hx, s] of [[20, 1], [76, -1]] as [number, number][]) {
    for (let y = 128; y <= 134; y++) { P(hx, y, pele.funda, 0.75); P(hx + 2 * s, y, pele.funda, 0.75); }
    P(hx + 5 * s, 125, pele.sombra); P(hx + 5 * s, 126, pele.sombra);
  }
}

/** A pessoa pixelizada: 96×224 pixels do jogo. */
export function desenharPessoa(a: Aparencia): ImageData {
  const d = reduzir(desenharGrande(a), LARG, ALT);
  quantizar(d, 40);
  contornar(d, 0.55);
  detalhes(d, a);
  return d;
}

export type { Forma };
