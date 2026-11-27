// O novo desenhista de pessoas: corpo inteiro desenhado em 4× (384×896) com anatomia por curvas,
// luz e sombra, texturas de pano, e pixelizado para 96×224, a caixa do jogo.
// Proporções medidas nas referências do dono: cabeça (com cabelo) ~19% da altura, ombros ~29%,
// cada perna de calça larga ~14%.
// Implementa: design/arte/guia-personagens.md.
import {
  alfa, contornar, curva, dentro, dobra, elipse, espelho, jeans, pintar, quantizar, rampa, reduzir, sorteio, xadrez,
  type Ctx, type Forma, type Ponto, type Rampa,
} from './pincel';

export const ESCALA = 4, LARG = 96, ALT = 224;
const CX = 192;

/** O que define a aparência na amostra. */
export interface Aparencia {
  pele: string;
  cabelo: string;
  pontas: string;
  camisa: { fundo: string; faixa: string; fio: string };
  calca: string;
  tenis: string;
  sola: string;
  fone: boolean;
  semente: string;
}

export const AMOSTRA: Aparencia = {
  pele: '#a46c45',
  cabelo: '#24160f',
  pontas: '#8e5428',
  camisa: { fundo: '#a3192f', faixa: '#1c2152', fio: '#e0566a' },
  calca: '#79818f',
  tenis: '#262b45',
  sola: '#e9e6de',
  fone: true,
  semente: 'amostra-1',
};

const lados = (pts: Ponto[]): [Ponto[], Ponto[]] => [pts, espelho(pts, CX)];

/** Pontos ao longo de uma curva suave (Catmull-Rom), a cada `passo` pixels mais ou menos. */
function amostrar(pts: Ponto[], passo: number): Ponto[] {
  const out: Ponto[] = [], n = pts.length, at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(2, Math.ceil(seg / passo));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}

/** Um dread: gomos torcidos ao longo da curva, com luz do lado esquerdo e a ponta mais clara. */
function dread(x: Ctx, pts: Ponto[], larg: number, cabelo: Rampa, pontas: string): void {
  const s = amostrar(pts, larg * 0.55);
  x.save();
  x.lineCap = 'round'; x.lineJoin = 'round';
  const tubo = curva(pts, false);
  x.lineWidth = larg + 5; x.strokeStyle = cabelo.contorno; x.stroke(tubo.p);
  s.forEach(([px, py], i) => {
    const prox = s[Math.min(s.length - 1, i + 1)], ant = s[Math.max(0, i - 1)];
    const ang = Math.atan2(prox[1] - ant[1], prox[0] - ant[0]);
    const fim = i / (s.length - 1), cor = fim > 0.72 ? pontas : cabelo.base;
    const w = larg * (0.5 - fim * 0.08);
    x.fillStyle = i % 2 ? cabelo.sombra : cor;
    x.beginPath(); x.ellipse(px, py, w * 0.62, w, ang + 0.5, 0, Math.PI * 2); x.fill();
    if (i % 2 === 0) {
      x.fillStyle = alfa(cabelo.luz, fim > 0.72 ? 0.5 : 0.75);
      x.beginPath(); x.ellipse(px - w * 0.35, py - w * 0.2, w * 0.22, w * 0.45, ang + 0.5, 0, Math.PI * 2); x.fill();
    }
  });
  x.restore();
}

/** Desenha a calça inteira numa camada separada, para os bolsos poderem cobrir o punho depois. */
function camadaCalca(a: Aparencia, r: Rampa): { c: HTMLCanvasElement; forma: Forma } {
  const c = document.createElement('canvas');
  c.width = LARG * ESCALA; c.height = ALT * ESCALA;
  const x = c.getContext('2d')!;
  const calca = curva([
    [114, 476], [104, 540], [98, 620], [98, 720], [100, 800], [94, 856], [140, 866], [184, 856], [182, 770],
    [181, 700], [185, 624], [192, 580], [199, 624], [203, 700], [202, 770], [200, 856], [244, 866], [290, 856],
    [284, 800], [286, 720], [286, 620], [280, 540], [270, 476],
  ]);
  pintar(x, calca, r, { textura: jeans(x, a.calca, 3), sombraLado: 0.6, borda: 16 });
  dentro(x, calca, () => {
    for (const [jx, jy] of [[134, 640], [132, 740], [226, 640], [228, 740]] as Ponto[]) {
      const g = x.createRadialGradient(jx - 8, jy, 2, jx, jy, 40);
      g.addColorStop(0, alfa(r.luz, 0.55)); g.addColorStop(1, alfa(r.luz, 0));
      x.fillStyle = g; x.fillRect(jx - 48, jy - 60, 96, 120);
    }
    x.lineWidth = 4; x.strokeStyle = alfa(r.funda, 0.85);
    x.stroke(curva([[192, 580], [192, 540], [191, 490]], false).p);
    x.strokeStyle = alfa('#c9a25a', 0.45); x.lineWidth = 2.5;
    x.stroke(curva([[104, 560], [100, 690], [101, 830]], false).p);
    x.stroke(curva([[280, 560], [284, 690], [283, 830]], false).p);
    // vincos atrás do joelho e a barra larga empilhada no tênis
    dobra(x, [[110, 700], [138, 716], [176, 706]], r, 7);
    dobra(x, [[208, 708], [242, 716], [278, 702]], r, 7);
    for (const y of [784, 808, 832]) {
      dobra(x, [[100, y], [130, y + 12], [178, y + 2]], r, 6);
      dobra(x, [[206, y + 4], [250, y + 12], [284, y]], r, 6);
    }
    dobra(x, [[150, 520], [170, 560], [186, 584]], r, 5);
    dobra(x, [[234, 520], [214, 560], [198, 584]], r, 5);
  });
  return { c, forma: calca };
}

/** Desenha a pessoa em 4×. Devolve o canvas grande (antes de pixelizar). */
export function desenharGrande(a: Aparencia): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = LARG * ESCALA; c.height = ALT * ESCALA;
  const x = c.getContext('2d')!;
  const rnd = sorteio(a.semente);
  const pele = rampa(a.pele), cab = rampa(a.cabelo, 0.8);
  const camisaR = rampa(a.camisa.fundo), calcaR = rampa(a.calca), tenisR = rampa(a.tenis), solaR = rampa(a.sola, 0.5);
  const xad = (ang: number) => xadrez(x, a.camisa.fundo, a.camisa.faixa, a.camisa.fio, 46, ang);

  // ---- dreads de trás: volume que sai do alto da cabeça e cai até os ombros
  for (let i = 0; i < 26; i++) {
    const lado = i % 2 ? 1 : -1, k = (i >> 1) / 12;
    const sx = CX + lado * (4 + k * 44), sy = 36 + k * 26 + rnd() * 6;
    const ex = CX + lado * (54 + k * 26 + rnd() * 18), ey = 140 + k * 60 + rnd() * 30;
    const sobe = 10 + rnd() * 14;
    dread(x, [[sx, sy], [sx + lado * (26 + rnd() * 14), sy - sobe * (1 - k)], [ex + lado * 10, (sy + ey) / 2], [ex, ey]], 15, cab, a.pontas);
  }

  // ---- calça e tênis
  const calca = camadaCalca(a, calcaR);
  x.drawImage(calca.c, 0, 0);
  for (const pe of lados([[98, 838], [146, 824], [192, 836], [198, 862], [194, 890], [140, 894], [86, 890], [78, 866]])) {
    const t = curva(pe);
    pintar(x, t, tenisR, { sombraLado: 0.5, borda: 8 });
    const lx = pe[1][0], esq = pe === pe;
    dentro(x, t, () => {
      x.strokeStyle = alfa('#e6e6ee', 0.9); x.lineWidth = 4;
      for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(lx - 14, 846 + i * 7); x.lineTo(lx + 14, 844 + i * 7); x.stroke(); }
      x.fillStyle = alfa('#b8bdd0', 0.5); x.fillRect(Math.min(pe[0][0], pe[2][0]) + 6, 858, 26, 5);
    });
    void esq;
    const so = curva([pe[7], [pe[3][0], 870], pe[4], pe[5], pe[6]]);
    pintar(x, so, solaR, { borda: 4, brilho: 0.6 });
  }

  // ---- pescoço com o trapézio
  const pescoco = curva([[170, 150], [214, 150], [218, 196], [244, 214], [140, 214], [166, 196]]);
  pintar(x, pescoco, pele, { sombraLado: 0.7, sombraBaixo: 0.3, borda: 8 });
  dentro(x, pescoco, () => { x.fillStyle = alfa(pele.funda, 0.6); x.fillRect(150, 146, 90, 26); });

  // ---- camisa larga: corpo com barra arredondada
  const corpo = curva([
    [166, 196], [124, 206], [92, 222], [100, 300], [108, 400], [110, 480], [118, 500], [150, 514], [192, 526],
    [234, 514], [266, 500], [274, 480], [276, 400], [284, 300], [292, 222], [260, 206], [218, 196], [192, 232],
  ]);
  pintar(x, corpo, camisaR, { textura: xad(0), sombraLado: 0.6, borda: 16 });
  dentro(x, corpo, () => {
    x.strokeStyle = alfa(camisaR.funda, 0.95); x.lineWidth = 4;
    x.stroke(curva([[195, 232], [196, 380], [195, 526]], false).p);
    for (const y of [276, 330, 384, 438, 492]) { x.fillStyle = '#ece2d6'; x.beginPath(); x.arc(200, y, 3.5, 0, 7); x.fill(); }
    dobra(x, [[146, 260], [156, 320], [150, 380]], camisaR, 6);
    dobra(x, [[238, 270], [230, 330], [238, 396]], camisaR, 6);
    dobra(x, [[134, 440], [164, 474], [190, 486]], camisaR, 7);
    dobra(x, [[252, 432], [224, 470], [204, 486]], camisaR, 7);
    x.fillStyle = alfa(camisaR.funda, 0.5);
    x.fillRect(100, 230, 30, 270); x.fillRect(256, 230, 30, 270);
  });

  // ---- mangas largas, braço descendo até o bolso
  const mangas: Forma[] = [];
  lados([[96, 206], [78, 250], [72, 320], [76, 384], [88, 440], [104, 492], [118, 516], [162, 506], [150, 452], [138, 392], [132, 330], [134, 270], [140, 224]])
    .forEach((m, i) => {
      const manga = curva(m), s = i ? 1 : -1;
      mangas.push(manga);
      pintar(x, manga, camisaR, { textura: xad(s * 9), sombraLado: 0.55, borda: 14 });
      dentro(x, manga, () => {
        const f = (p: Ponto[]) => i ? espelho(p, CX) : p;
        dobra(x, f([[80, 370], [104, 380], [130, 372]]), camisaR, 6);
        dobra(x, f([[84, 396], [108, 408], [136, 400]]), camisaR, 5);
        dobra(x, f([[96, 470], [122, 480], [152, 474]]), camisaR, 5);
        // punho dobrado
        x.fillStyle = alfa(camisaR.funda, 0.45); x.fill(curva(f([[100, 490], [160, 486], [164, 508], [116, 518]])).p);
      });
    });

  // ---- o bolso: a calça volta por cima do punho, abaixo da boca do bolso (a mão entra nele)
  for (const b of lados([[96, 500], [126, 498], [168, 518], [176, 540], [176, 600], [96, 600]])) {
    const regiao = curva(b, true, 0);
    dentro(x, regiao, () => x.drawImage(calca.c, 0, 0));
    x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = calcaR.contorno;
    x.stroke(curva([b[0], b[1], b[2], b[3]], false).p);
    x.lineWidth = 2.5; x.strokeStyle = alfa(calcaR.luz, 0.6);
    x.save(); x.translate(0, 4); x.stroke(curva([b[1], b[2]], false).p); x.restore();
  }

  // ---- cabeça
  for (const ox of [CX - 54, CX + 54]) {
    const o = elipse(ox, 130, 10, 17);
    pintar(x, o, pele, { sombraLado: 0.6, borda: 6 });
    dentro(x, o, () => { x.fillStyle = alfa(pele.funda, 0.5); x.fill(elipse(ox + (ox < CX ? 2 : -2), 131, 4, 9).p); });
  }
  const rosto = curva([
    [192, 56], [226, 62], [244, 88], [248, 120], [243, 148], [230, 168], [212, 180], [192, 184], [172, 180],
    [154, 168], [141, 148], [136, 120], [140, 88], [158, 62],
  ]);
  pintar(x, rosto, pele, { sombraLado: 0.55, borda: 12 });
  dentro(x, rosto, () => {
    let g = x.createRadialGradient(166, 140, 2, 166, 140, 26);
    g.addColorStop(0, alfa(pele.luz, 0.55)); g.addColorStop(1, alfa(pele.luz, 0));
    x.fillStyle = g; x.fillRect(130, 108, 72, 70);
    g = x.createLinearGradient(0, 156, 0, 186);
    g.addColorStop(0, alfa(pele.sombra, 0)); g.addColorStop(1, alfa(pele.sombra, 0.55));
    x.fillStyle = g; x.fillRect(140, 156, 110, 32);
    // sombra das mechas na testa
    g = x.createLinearGradient(0, 88, 0, 118);
    g.addColorStop(0, alfa(pele.funda, 0.7)); g.addColorStop(1, alfa(pele.funda, 0));
    x.fillStyle = g; x.fillRect(136, 86, 112, 34);
  });

  // ---- traços do rosto
  const tr = (pts: Ponto[], w: number, cor: string) => { x.lineCap = 'round'; x.lineWidth = w; x.strokeStyle = cor; x.stroke(curva(pts, false).p); };
  tr([[154, 113], [166, 106], [182, 109]], 7, cab.base);
  tr([[202, 109], [218, 106], [230, 113]], 7, cab.base);
  for (const ex of [170, 214]) {
    x.fillStyle = '#eadfd2'; x.fill(elipse(ex, 124, 12, 5.5).p);
    x.fillStyle = '#2a170c'; x.beginPath(); x.arc(ex + 2, 124.5, 5.5, 0, 7); x.fill();
    x.fillStyle = '#0d0705'; x.beginPath(); x.arc(ex + 2, 124.5, 2.6, 0, 7); x.fill();
    x.fillStyle = '#fbf4ea'; x.fillRect(ex, 121, 3, 3);
    tr([[ex - 13, 124], [ex, 117.5], [ex + 13, 122]], 5, '#160b06');
    tr([[ex - 9, 130], [ex + 9, 130]], 2.5, alfa(pele.funda, 0.55));
  }
  tr([[190, 120], [188, 138], [187, 146]], 4, alfa(pele.luz, 0.75));
  tr([[199, 122], [203, 142], [201, 152]], 6, alfa(pele.sombra, 0.9));
  x.fillStyle = pele.funda; x.fill(elipse(185, 153, 4, 2.6).p); x.fill(elipse(201, 153, 4, 2.6).p);
  tr([[180, 156], [192, 160], [205, 156]], 3.5, alfa(pele.sombra, 0.8));
  tr([[178, 168], [192, 165.5], [207, 168]], 4.5, pele.contorno);
  tr([[183, 174], [192, 176], [202, 174]], 4, alfa(pele.luz, 0.55));
  dentro(x, rosto, () => {
    for (let i = 0; i < 90; i++) {
      const a2 = rnd() * Math.PI, rr = 34 + rnd() * 12;
      x.fillStyle = alfa(pele.funda, 0.32);
      x.fillRect(192 + Math.cos(a2) * rr * 1.15, 148 + Math.sin(a2) * rr * 0.9, 2.5, 2.5);
    }
  });

  // ---- dreads da frente: base do cabelo e mechas caindo sobre a testa e dos lados
  pintar(x, curva([[138, 116], [132, 76], [150, 44], [192, 30], [234, 44], [252, 76], [246, 116], [232, 88], [192, 76], [152, 88]]), cab, { sombraLado: 0.5, borda: 8 });
  // mechas que tombam pra frente, cada uma pra um lado, algumas se cruzando
  for (let i = 0; i < 17; i++) {
    const t0 = i / 16, sx = 146 + t0 * 92 + (rnd() - 0.5) * 8, sy = 40 + Math.abs(t0 - 0.5) * 36;
    const borda = Math.abs(t0 - 0.5) > 0.38;
    const tomba = (t0 - 0.5) * (borda ? 50 : 24) + (rnd() - 0.5) * 26;
    const ex = sx + tomba, ey = borda ? 150 + rnd() * 56 : 100 + rnd() * 22;
    const meio: Ponto = [sx + tomba * 0.35 + (rnd() - 0.5) * 10, sy - 6 - rnd() * 10];
    dread(x, [[sx - tomba * 0.1, sy + 4], meio, [ex - tomba * 0.15, (meio[1] + ey) / 2], [ex, ey]], 14, cab, a.pontas);
  }

  // ---- fone com fio
  if (a.fone) {
    for (const [ox, dir] of [[CX - 50, 1], [CX + 50, -1]] as [number, number][]) {
      x.fillStyle = '#f4f4f6'; x.fill(elipse(ox, 142, 6, 7).p);
      x.strokeStyle = '#3a3a44'; x.lineWidth = 2; x.stroke(elipse(ox, 142, 6, 7).p);
      x.lineCap = 'round';
      const fio = curva([[ox, 148], [ox + dir * 4, 190], [ox + dir * 16, 250], [ox + dir * 32, 320], [CX - dir * 4, 384]], false);
      x.lineWidth = 5; x.strokeStyle = '#34343e'; x.stroke(fio.p);
      x.lineWidth = 3; x.strokeStyle = '#f6f6f8'; x.stroke(fio.p);
    }
  }

  // ---- gola
  for (const g of lados([[162, 194], [192, 234], [176, 244], [144, 210]])) {
    pintar(x, curva(g), camisaR, { textura: xad(g === g ? 30 : -30), sombraLado: 0.5, borda: 6 });
  }
  void mangas;
  return c;
}

/** A pessoa pixelizada: 96×224 pixels do jogo. */
export function desenharPessoa(a: Aparencia): ImageData {
  const d = reduzir(desenharGrande(a), LARG, ALT);
  quantizar(d, 44);
  contornar(d, 0.62);
  return d;
}
