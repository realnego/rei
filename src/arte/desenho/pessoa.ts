// O desenhista de pessoas (estilo temporário, aprovado pelo dono como base): pixel art de
// streetwear de frente, corpo magro, cabeça com ~15% da altura, ombro caído, cintura alta, calça
// reta larga, sombra em faixas chapadas, contorno fino, rosto pixel a pixel no tamanho do jogo.
// O corpo é pintado em 4× (384×896) e reduzido para a caixa do jogo, 96×224.
// Implementa: design/arte/guia-personagens.md.
import {
  alfa, cel, contornar, curva, dentro, elipse, espelho, faixa, misturar, px, quantizar, rampa, reduzir, sorteio,
  type Ctx, type Ponto, type Rampa,
} from './pincel';

export const ESCALA = 4, LARG = 96, ALT = 224;
/** A tela de pintura de verdade: 2× o pixel do jogo (as coordenadas continuam em 4×, com escala ½). */
const PINTURA = 2;
const CX = 192, CHAO = 888, NUCA: Ponto = [192, 190];

export type Sexo = 'm' | 'f';
export type Idade = 'crianca' | 'jovem' | 'adulto' | 'velho';
export type EstiloCabelo = 'franja' | 'raspado' | 'black' | 'twists' | 'nago' | 'careca' | 'lateral' | 'longo' | 'cacheado' | 'trancas' | 'coque' | 'chanel';
export type Topo = 'camiseta' | 'moletom' | 'camisa' | 'regata' | 'puffer' | 'jaleco' | 'farda' | 'listrado';
export type Baixo = 'calca' | 'cargo' | 'bermuda';
export type Calcado = 'tenis' | 'coturno' | 'chinelo';
export type Chapeu = 'bone' | 'bandana' | 'quepe' | 'capacete' | 'touca';

/** Tudo o que define a aparência de uma pessoa. */
export interface Aparencia {
  sexo: Sexo;
  idade: Idade;
  /** Escala do corpo (1 = adulto) e da cabeça (criança tem a cabeça proporcionalmente maior). */
  escalaCorpo: number;
  escalaCabeca: number;
  pele: string;
  olhos: string;
  cabelo: { estilo: EstiloCabelo; cor: string };
  /** 0 sem barba, 1 rala, 2 cavanhaque, 3 cheia. */
  barba: number;
  topo: { tipo: Topo; cor: string };
  baixo: { tipo: Baixo; cor: string };
  calcado: { tipo: Calcado; cor: string; sola: string };
  chapeu: { tipo: Chapeu; cor: string } | null;
  oculos: 'grau' | 'escuro' | null;
  brinco: boolean;
  corrente: 'ouro' | 'prata' | null;
  gravata: string | null;
  cicatriz: boolean;
  barriga: boolean;
  /** 0 neutra, 1 sorriso, 2 séria, 3 de canto. */
  boca: number;
  piscando: boolean;
  semente: string;
}

/** A amostra aprovada como base (rapaz de moletom, calça larga, coturno e franja). */
export const AMOSTRA: Aparencia = {
  sexo: 'm', idade: 'jovem', escalaCorpo: 1, escalaCabeca: 1,
  pele: '#e3b48a', olhos: '#2a1a10',
  cabelo: { estilo: 'franja', cor: '#1b1a20' }, barba: 0,
  topo: { tipo: 'moletom', cor: '#55544c' }, baixo: { tipo: 'calca', cor: '#1f2a4a' },
  calcado: { tipo: 'coturno', cor: '#18171b', sola: '#7a5532' },
  chapeu: null, oculos: null, brinco: false, corrente: null, gravata: null, cicatriz: false, barriga: false,
  boca: 0, piscando: false, semente: 'amostra-2',
};

// ---------- geometria: o corpo masculino de base, afinado para o feminino ----------

/** Quanto cada altura do corpo encolhe na largura (1 = igual ao de base). */
function largura(a: Aparencia, y: number): number {
  const pts: [number, number][] = a.sexo === 'f'
    ? [[150, 0.86], [200, 0.82], [260, 0.8], [330, 0.78], [392, 0.96], [470, 0.98], [900, 0.92]]
    : [[150, 1], [900, 1]];
  if (a.barriga) for (const p of pts) if (p[0] >= 260 && p[0] <= 392) p[1] *= 1.1;
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) {
    const [y0, k0] = pts[i - 1], [y1, k1] = pts[i];
    return k0 + (k1 - k0) * (y - y0) / (y1 - y0);
  }
  return pts[pts.length - 1][1];
}
const ajustar = (a: Aparencia, pts: Ponto[]): Ponto[] => pts.map(([x, y]) => [CX + (x - CX) * largura(a, y), y]);
const par = (a: Aparencia, pts: Ponto[]): [Ponto[], Ponto[]] => [ajustar(a, pts), ajustar(a, espelho(pts, CX))];

/** Faixa vertical de dobra (sombra comprida com um fio de luz do lado). */
function vinco(x: Ctx, pts: Ponto[], r: Rampa, larg: number): void {
  const c = curva(pts, false);
  x.save(); x.lineCap = 'round';
  x.lineWidth = larg; x.strokeStyle = r.sombra; x.stroke(c.p);
  x.translate(-larg * 0.9, 0); x.lineWidth = larg * 0.5; x.strokeStyle = alfa(r.luz, 0.8); x.stroke(c.p);
  x.restore();
}
const traco = (x: Ctx, pts: Ponto[], w: number, cor: string) => { x.lineCap = 'round'; x.lineWidth = w; x.strokeStyle = cor; x.stroke(curva(pts, false).p); };

// ---------- corpo ----------

function pernasPele(x: Ctx, a: Aparencia, pele: Rampa): void {
  // panturrilhas (bermuda) e o peito do pé (chinelo)
  for (const p of par(a, [[104, 560], [168, 560], [170, 700], [166, 840], [124, 846], [110, 760], [104, 660]])) cel(x, curva(p), pele, { luz: 6, sombra: 12, funda: 3 });
}

function calca(x: Ctx, a: Aparencia): void {
  const r = rampa(a.baixo.cor, 0.8, 250, 0.75), curta = a.baixo.tipo === 'bermuda';
  const fim = curta ? 640 : 842, fim2 = curta ? 650 : 848;
  const f = curva(ajustar(a, [
    [100, 384], [94, 450], [90, 560], [88, curta ? 630 : 720], [86, fim], [124, fim2], [182, fim], [182, curta ? 620 : 700], [184, 590], [192, 540],
    [200, 590], [202, curta ? 620 : 700], [202, fim], [260, fim2], [298, fim], [296, curta ? 630 : 720], [294, 560], [290, 450], [284, 384],
  ]), true, 0.35);
  cel(x, f, r, { luz: 10, sombra: 22, funda: 7 });
  dentro(x, f, () => {
    vinco(x, ajustar(a, [[142, 600], [140, 720], [138, fim - 10]]), r, 6);
    vinco(x, ajustar(a, [[246, 590], [250, 720], [252, fim - 10]]), r, 7);
    x.fillStyle = r.sombra; x.fill(curva(ajustar(a, [[170, 560], [182, 600], [182, fim], [170, fim]]), true, 0).p);
    x.strokeStyle = alfa(a.baixo.tipo === 'calca' ? '#b9a072' : r.luz, 0.7); x.lineWidth = 2.5;
    x.stroke(curva([[192, 408], [192, 500]], false).p);
    for (const s of par(a, [[108, 410], [130, 436], [150, 446]])) x.stroke(curva(s, false).p);
    if (a.baixo.tipo === 'cargo') for (const b of par(a, [[90, 560], [116, 556], [118, 624], [92, 628]])) cel(x, curva(b, true, 0.1), r, { luz: 3, sombra: 6, funda: 2 });
    x.fillStyle = r.sombra;
    if (!curta) { x.fillRect(90, 818, 96, 8); x.fillRect(198, 818, 96, 8); }
  });
}

function calcados(x: Ctx, a: Aparencia, pele: Rampa): void {
  const c = a.calcado, r = rampa(c.cor, 0.6), sola = rampa(c.sola);
  for (const pe of par(a, [[76, 852], [84, 822], [132, 810], [178, 818], [192, 848], [188, 868], [80, 868]])) {
    const e0 = Math.min(pe[0][0], pe[4][0]) - 4, e1 = Math.max(pe[0][0], pe[4][0]) + 4;
    if (c.tipo === 'chinelo') {
      // pé de fora, com a tira do chinelo e a sola fina
      cel(x, curva([[e0 + 8, 846], [e1 - 8, 846], [e1 - 2, 872], [e0 + 2, 872]], true, 0.4), pele, { luz: 4, sombra: 8, funda: 3 });
      cel(x, curva([[e0, 868], [e1, 868], [e1, 880], [e0, 880]], true, 0.3), r, { luz: 2, sombra: 4, funda: 2 });
      traco(x, [[e0 + 14, 866], [(e0 + e1) / 2, 850], [e1 - 14, 866]], 6, r.base);
      continue;
    }
    const alto = c.tipo === 'coturno';
    const s = curva(alto ? pe : pe.map(([px2, py]) => [px2, Math.max(py, 830)] as Ponto), true, 0.45);
    cel(x, s, r, { luz: 6, sombra: 16, funda: 4 });
    dentro(x, s, () => {
      x.fillStyle = alfa(r.luz, 0.95); x.fill(elipse((e0 + e1) / 2 - 6, 844, 18, 6, -0.2).p);
      if (!alto) for (let i = 0; i < 3; i++) traco(x, [[(e0 + e1) / 2 - 14, 834 + i * 6], [(e0 + e1) / 2 + 12, 832 + i * 6]], 3, alfa(misturar(c.cor, '#ffffff', 0.7), 0.9));
    });
    const so = curva([[e0, alto ? 856 : 862], [e1, alto ? 856 : 862], [e1, 876], [e1 - 6, 886], [e0 + 6, 886], [e0, 876]], true, 0.3);
    cel(x, so, sola, { luz: 4, sombra: 8, funda: 3 });
    if (alto) dentro(x, so, () => { x.fillStyle = sola.funda; for (let i = 0; i < 7; i++) x.fillRect(e0 + 4 + i * 18, 878, 9, 8); });
  }
}

/** Braço de pele (camiseta e regata) e as mãos. */
function bracosEMaos(x: Ctx, a: Aparencia, pele: Rampa, nu: 'nada' | 'antebraco' | 'inteiro'): void {
  if (nu !== 'nada') for (const b of par(a, [[nu === 'inteiro' ? 112 : 80, nu === 'inteiro' ? 206 : 290], [nu === 'inteiro' ? 86 : 72, 300], [70, 380], [66, 450], [102, 452], [106, 380], [110, 300]])) {
    cel(x, curva(b, true, 0.4), pele, { luz: 6, sombra: 12, funda: 4 });
  }
  for (const m of par(a, [[68, 466], [98, 466], [102, 486], [106, 502], [100, 510], [96, 532], [86, 544], [74, 540], [68, 522], [64, 492]])) {
    const mao = curva(m);
    cel(x, mao, pele, { luz: 6, sombra: 12, funda: 4 });
    if (nu === 'nada') faixa(x, mao, pele.sombra, 0, 14);
  }
}

function roupaDeCima(x: Ctx, a: Aparencia): void {
  const t = a.topo.tipo, r = rampa(a.topo.cor, 0.9), escura = rampa(misturar(a.topo.cor, '#111114', 0.6), 0.7);
  const longa = t !== 'camiseta' && t !== 'regata' && t !== 'listrado';
  const largo = t === 'puffer' ? 10 : 0;
  let listras: CanvasPattern | null = null;
  if (t === 'listrado') {
    const c = document.createElement('canvas'); c.width = 8; c.height = 24;
    const q = c.getContext('2d')!; q.fillStyle = '#ece8df'; q.fillRect(0, 0, 8, 24); q.fillStyle = '#26252b'; q.fillRect(0, 0, 8, 12);
    listras = x.createPattern(c, 'repeat');
  }
  // mangas
  if (t !== 'regata') {
    for (const m of par(a, longa
      ? [[118, 200], [94 - largo, 212], [76 - largo, 248], [62 - largo, 310], [54 - largo, 372], [58 - largo, 420], [66, 450], [104, 452], [108 + largo / 2, 420], [110, 360], [110, 300], [114, 246]]
      : [[118, 200], [94, 212], [78, 246], [70, 290], [74, 306], [112, 304], [112, 260], [116, 230]])) {
      const manga = curva(m, true, 0.4);
      cel(x, manga, r, { luz: 8, sombra: 18, funda: 6, textura: listras });
      dentro(x, manga, () => {
        if (longa) { traco(x, [[m[3][0] + 10, 330], [m[3][0] + 30, 346]], 6, r.sombra); traco(x, [[m[4][0] + 8, 388], [m[4][0] + 34, 402]], 6, r.sombra); }
        if (t === 'puffer') for (let y = 250; y < 440; y += 34) traco(x, [[40, y], [130, y + 6]], 4, r.sombra);
        if (t === 'farda') { x.fillStyle = '#c8a23c'; x.fill(elipse(m[2][0] + 18, 262, 9, 11).p); }
      });
    }
    if (longa) for (const p of par(a, [[64, 444], [106, 446], [104, 470], [66, 468]])) cel(x, curva(p, true, 0.2), t === 'moletom' || t === 'puffer' ? escura : r, { luz: 4, sombra: 10, funda: 3 });
  }
  if (t === 'regata') {
    // cava funda: o corpo começa mais pra dentro
    const reg = curva(ajustar(a, [[160, 188], [136, 214], [128, 260], [120, 320], [116, 398], [192, 404], [268, 398], [264, 320], [256, 260], [248, 214], [224, 188], [192, 214]]), true, 0.4);
    cel(x, reg, r, { luz: 10, sombra: 22, funda: 7, baixo: 10 });
    return;
  }
  // corpo
  const comprido = t === 'jaleco' ? 600 : 398;
  const corpo = curva(ajustar(a, [
    [170, 186], [140, 194], [116, 206], [106 - largo, 240], [106 - largo, 300], [106 - largo, 350], [104 - largo, comprido - 6], [192, comprido],
    [280 + largo, comprido - 6], [278 + largo, 350], [278 + largo, 300], [278 + largo, 240], [268, 206], [244, 194], [214, 186], [192, 210],
  ]), true, 0.4);
  cel(x, corpo, r, { luz: 10, sombra: 24, funda: 7, baixo: 10, textura: listras });
  dentro(x, corpo, () => {
    for (const [pts, w] of [
      [[[140, 250], [148, 320], [144, 380]], 6], [[[244, 250], [238, 320], [242, 380]], 6],
      [[[118, 370], [150, 386], [176, 390]], 5], [[[266, 370], [236, 386], [208, 390]], 5],
    ] as [Ponto[], number][]) traco(x, ajustar(a, pts), w, r.sombra);
    if (t === 'puffer') for (let y = 236; y < 400; y += 34) traco(x, [[96, y], [288, y + 4]], 4, r.sombra);
    if (t === 'camisa' || t === 'farda' || t === 'jaleco') {
      traco(x, [[195, 214], [196, comprido]], 4, r.funda);
      for (let y = 250; y < comprido - 10; y += 46) { x.fillStyle = misturar(a.topo.cor, '#ffffff', 0.6); x.beginPath(); x.arc(201, y, 3.5, 0, 7); x.fill(); }
    }
    if (t === 'farda') for (const b of par(a, [[132, 250], [170, 250], [170, 290], [132, 290]])) cel(x, curva(b, true, 0), r, { luz: 2, sombra: 4, funda: 2 });
    if (t === 'jaleco') { x.fillStyle = rampa('#5b7fa8').base; x.fill(curva([[176, 196], [208, 196], [204, 420], [180, 420]], true, 0.2).p); }
    if (t === 'puffer') traco(x, [[192, 196], [192, comprido]], 4, r.funda);
  });
  // gola
  const gola = t === 'camisa' || t === 'farda' || t === 'jaleco' || t === 'puffer';
  if (gola) for (const g of par(a, t === 'puffer' ? [[160, 176], [192, 182], [192, 214], [160, 200]] : [[164, 188], [192, 226], [178, 236], [148, 206]])) cel(x, curva(g), r, { luz: 4, sombra: 8, funda: 3 });
  else dentro(x, corpo, () => { x.fillStyle = escura.base; x.fill(curva([[168, 188], [192, 222], [216, 188], [204, 190], [192, 206], [180, 190]], true, 0.2).p); });
}

function enfeitesDoCorpo(x: Ctx, a: Aparencia): void {
  const t = a.topo.tipo;
  if ((t === 'camiseta' || t === 'regata' || t === 'listrado') && a.baixo.tipo !== 'bermuda') {
    cel(x, curva(ajustar(a, [[100, 398], [284, 398], [284, 412], [100, 412]]), true, 0), rampa('#18171a', 0.6), { luz: 0, sombra: 0, funda: 0 });
  }
  if (t === 'moletom') {
    cel(x, curva(ajustar(a, [[100, 386], [284, 386], [284, 408], [100, 408]]), true, 0), rampa('#18171a', 0.6), { luz: 0, sombra: 0, funda: 0 });
    cel(x, curva([[178, 386], [206, 386], [206, 408], [178, 408]], true, 0), rampa('#b9bcc4'), { luz: 3, sombra: 6, funda: 2 });
  }
  if (a.gravata) cel(x, curva([[186, 212], [198, 212], [204, 330], [192, 346], [180, 330]], true, 0.2), rampa(a.gravata), { luz: 3, sombra: 6, funda: 2 });
  if (a.corrente) {
    const cor = a.corrente === 'ouro' ? '#d9a93a' : '#c9ccd4';
    traco(x, [[166, 192], [176, 236], [192, 252], [208, 236], [218, 192]], 5, rampa(cor).funda);
    traco(x, [[166, 190], [176, 234], [192, 250], [208, 234], [218, 190]], 3, cor);
  }
}

// ---------- cabeça ----------

const ROSTO: Ponto[] = [
  [192, 64], [214, 68], [228, 86], [232, 114], [229, 140], [220, 160], [206, 172], [192, 176], [178, 172],
  [164, 160], [155, 140], [152, 114], [156, 86], [170, 68],
];

function cabeloAtras(x: Ctx, a: Aparencia, cab: Rampa, rnd: () => number): void {
  const e = a.cabelo.estilo;
  if (e === 'longo') cel(x, curva([[146, 100], [138, 200], [134, 300], [160, 320], [224, 320], [250, 300], [246, 200], [238, 100], [192, 50]]), cab, { luz: 8, sombra: 16, funda: 5 });
  if (e === 'chanel') cel(x, curva([[144, 100], [140, 170], [150, 186], [234, 186], [244, 170], [240, 100], [192, 50]]), cab, { luz: 6, sombra: 14, funda: 5 });
  if (e === 'cacheado') {
    cel(x, curva([[192, 18], [250, 34], [276, 100], [272, 200], [240, 250], [144, 250], [112, 200], [108, 100], [134, 34]]), cab, { luz: 10, sombra: 18, funda: 6 });
    for (let i = 0; i < 70; i++) {
      const ang = rnd() * Math.PI * 2, rr = 60 + rnd() * 70;
      x.fillStyle = rnd() < 0.5 ? cab.luz : cab.sombra;
      x.fill(elipse(192 + Math.cos(ang) * rr * 0.62, 136 + Math.sin(ang) * rr * 0.85, 7, 7).p);
    }
  }
  if (e === 'trancas') {
    cel(x, curva([[144, 90], [130, 200], [126, 340], [258, 340], [254, 200], [240, 90], [192, 46]]), cab, { luz: 4, sombra: 10, funda: 4 });
    for (let i = 0; i < 12; i++) { const bx = 134 + i * 10.5; for (let y = 120; y < 340; y += 12) { x.fillStyle = (y / 12 + i) % 2 ? cab.luz : cab.sombra; x.fill(elipse(bx, y, 4, 6).p); } }
  }
}

function cabeloFrente(x: Ctx, a: Aparencia, cab: Rampa, rnd: () => number): void {
  const e = a.cabelo.estilo;
  const linhas = (lista: [Ponto[], string, number][]) => { for (const [p, c, w] of lista) traco(x, p, w, c); };
  if (e === 'franja') {
    const f = curva([[148, 126], [140, 98], [142, 68], [162, 46], [192, 38], [222, 44], [244, 64], [248, 98], [240, 126], [234, 100], [226, 102], [218, 92], [208, 102], [198, 94], [188, 104], [176, 94], [166, 102], [156, 96]], true, 0.3);
    cel(x, f, cab, { luz: 10, sombra: 14, funda: 5 });
    dentro(x, f, () => linhas([
      [[[160, 60], [176, 52], [196, 50]], cab.luz, 6], [[[168, 74], [186, 66], [204, 66]], cab.luz, 5],
      [[[154, 80], [160, 92]], cab.sombra, 5], [[[180, 76], [184, 96]], cab.sombra, 5], [[[206, 76], [204, 94]], cab.sombra, 5], [[[228, 78], [226, 94]], cab.sombra, 5],
    ]));
  } else if (e === 'raspado' || e === 'nago') {
    const f = curva([[152, 112], [148, 80], [166, 56], [192, 50], [218, 56], [236, 80], [232, 112], [226, 90], [192, 82], [158, 90]], true, 0.35);
    cel(x, f, cab, { luz: 6, sombra: 10, funda: 3 });
    dentro(x, f, () => {
      if (e === 'nago') for (let i = 0; i < 7; i++) { const bx = 160 + i * 11; traco(x, [[bx, 86], [bx + (bx - 192) * 0.15, 66], [bx + (bx - 192) * 0.35, 46]], 4, i % 2 ? cab.luz : cab.funda); }
      else for (let i = 0; i < 40; i++) { x.fillStyle = alfa(cab.luz, 0.5); x.fillRect(150 + rnd() * 84, 52 + rnd() * 40, 3, 3); }
    });
  } else if (e === 'black') {
    const f = curva([[150, 116], [140, 80], [150, 46], [192, 30], [234, 46], [244, 80], [234, 116], [226, 94], [192, 86], [158, 94]], true, 0.4);
    cel(x, f, cab, { luz: 10, sombra: 14, funda: 5 });
    dentro(x, f, () => { for (let i = 0; i < 50; i++) { x.fillStyle = rnd() < 0.5 ? cab.luz : cab.sombra; x.fill(elipse(146 + rnd() * 92, 34 + rnd() * 70, 4, 4).p); } });
  } else if (e === 'twists') {
    cel(x, curva([[152, 110], [146, 78], [164, 52], [192, 44], [220, 52], [238, 78], [232, 110], [192, 88]], true, 0.35), cab, { luz: 6, sombra: 10, funda: 4 });
    for (let i = 0; i < 16; i++) {
      const t = i / 15, sx = 150 + t * 84, sy = 50 + Math.abs(t - 0.5) * 30;
      const ex = sx + (t - 0.5) * 40 + (rnd() - 0.5) * 14, ey = 92 + rnd() * 30 + (Math.abs(t - 0.5) > 0.35 ? 40 : 0);
      traco(x, [[sx, sy - 12], [(sx + ex) / 2, sy - 6], [ex, ey]], 11, cab.contorno);
      traco(x, [[sx, sy - 12], [(sx + ex) / 2, sy - 6], [ex, ey]], 8, cab.base);
      traco(x, [[sx - 2, sy - 12], [(sx + ex) / 2 - 2, sy - 8]], 3, cab.luz);
    }
  } else if (e === 'lateral') {
    for (const l of [[[150, 92], [148, 126], [156, 138]], [[234, 92], [236, 126], [228, 138]]] as Ponto[][]) traco(x, l, 12, cab.base);
  } else if (e === 'longo' || e === 'chanel') {
    const f = curva([[150, 130], [142, 96], [150, 56], [192, 40], [234, 56], [242, 96], [234, 130], [224, 90], [196, 72], [178, 80], [160, 96]], true, 0.35);
    cel(x, f, cab, { luz: 8, sombra: 14, funda: 5 });
    dentro(x, f, () => linhas([[[[166, 58], [188, 50]], cab.luz, 6], [[[196, 56], [196, 72]], cab.funda, 4]]));
    for (const l of [[[150, 96], [146, 150], e === 'longo' ? [150, 250] : [152, 180]], [[234, 96], [238, 150], e === 'longo' ? [234, 250] : [232, 180]]] as Ponto[][]) { traco(x, l, 14, cab.contorno); traco(x, l, 10, cab.base); }
  } else if (e === 'cacheado') {
    for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? cab.luz : cab.base; x.fill(elipse(150 + i * 6.5, 64 + Math.sin(i) * 8, 9, 9).p); }
  } else if (e === 'trancas') {
    cel(x, curva([[150, 112], [148, 76], [166, 54], [192, 48], [218, 54], [236, 76], [234, 112], [192, 86]], true, 0.35), cab, { luz: 4, sombra: 10, funda: 4 });
  } else if (e === 'coque') {
    cel(x, curva([[152, 108], [148, 76], [166, 54], [192, 48], [218, 54], [236, 76], [232, 108], [192, 84]], true, 0.35), cab, { luz: 6, sombra: 10, funda: 4 });
    cel(x, elipse(192, 34, 22, 18), cab, { luz: 6, sombra: 10, funda: 4 });
  }
}

function chapeu(x: Ctx, a: Aparencia): void {
  if (!a.chapeu) return;
  const r = rampa(a.chapeu.cor, 0.8), t = a.chapeu.tipo;
  if (t === 'bone' || t === 'quepe') {
    cel(x, curva([[146, 96], [148, 62], [170, 42], [192, 38], [214, 42], [236, 62], [238, 96]], true, 0.4), r, { luz: 8, sombra: 14, funda: 5 });
    cel(x, elipse(192, 96, 52, 10), rampa(misturar(a.chapeu.cor, '#000000', t === 'quepe' ? 0.6 : 0.25)), { luz: 3, sombra: 6, funda: 2 });
    if (t === 'quepe') { x.fillStyle = '#d6b24a'; x.fill(elipse(192, 66, 9, 9).p); }
  } else if (t === 'bandana') {
    cel(x, curva([[148, 96], [146, 64], [168, 44], [192, 40], [216, 44], [238, 64], [236, 96], [192, 88]], true, 0.4), r, { luz: 8, sombra: 14, funda: 5 });
    cel(x, curva([[236, 80], [262, 96], [258, 140], [242, 136], [244, 104]], true, 0.4), r, { luz: 4, sombra: 8, funda: 3 });
  } else if (t === 'capacete') {
    cel(x, curva([[140, 100], [146, 54], [192, 30], [238, 54], [244, 100]], true, 0.45), r, { luz: 10, sombra: 16, funda: 5 });
    cel(x, elipse(192, 100, 60, 8), r, { luz: 3, sombra: 6, funda: 2 });
  } else if (t === 'touca') {
    cel(x, curva([[152, 96], [146, 40], [170, 6], [214, 6], [238, 40], [232, 96]], true, 0.4), r, { luz: 6, sombra: 12, funda: 4 });
  }
}

function cabeca(x: Ctx, a: Aparencia, pele: Rampa, cab: Rampa, rnd: () => number): void {
  const k = a.sexo === 'f' ? 0.94 : 1;
  const R = (pts: Ponto[]): Ponto[] => pts.map(([px2, py]) => [CX + (px2 - CX) * k, py]);
  for (const ox of [CX - 40 * k, CX + 40 * k]) cel(x, elipse(ox, 124, 7, 12), pele, { luz: 2, sombra: 5, funda: 2 });
  const rosto = curva(R(ROSTO), true, 0.45);
  cel(x, rosto, pele, { luz: 10, sombra: 16, funda: 5, baixo: 6 });
  const semCabelo = a.cabelo.estilo === 'careca' || a.cabelo.estilo === 'lateral';
  dentro(x, rosto, () => {
    x.fillStyle = alfa(pele.luz, 0.6); x.fill(elipse(170, 128, 9, 8).p);
    if (a.chapeu) { x.fillStyle = pele.sombra; x.fillRect(150, 100, 86, 8); }
    else if (!semCabelo) { x.fillStyle = pele.sombra; x.fillRect(150, 90, 86, 8); }
    if (a.barba === 3) cel(x, curva(R([[154, 128], [164, 158], [192, 182], [220, 158], [230, 128], [222, 150], [204, 156], [192, 146], [180, 156], [162, 150]]), true, 0.4), cab, { luz: 4, sombra: 8, funda: 3, contorno: false });
    if (a.barba === 2) { cel(x, curva([[180, 160], [204, 160], [202, 180], [182, 180]], true, 0.4), cab, { luz: 2, sombra: 4, funda: 2, contorno: false }); traco(x, [[178, 146], [192, 142], [206, 146]], 5, cab.base); }
    if (a.barba === 1) for (let i = 0; i < 90; i++) { const ang = rnd() * Math.PI, rr = 30 + rnd() * 12; x.fillStyle = alfa(cab.base, 0.35); x.fillRect(192 + Math.cos(ang) * rr * 1.1, 146 + Math.sin(ang) * rr * 0.75, 2.5, 2.5); }
    if (semCabelo) { x.fillStyle = alfa(pele.luz, 0.8); x.fill(elipse(176, 80, 12, 6, -0.4).p); }
  });
  cabeloFrente(x, a, cab, rnd);
  chapeu(x, a);
}

// ---------- montagem ----------

/** As transformações do corpo e da cabeça (a criança encolhe o corpo mais do que a cabeça). */
function transformacoes(a: Aparencia): { corpo: DOMMatrix; cabeca: DOMMatrix } {
  const sc = a.escalaCorpo, sh = a.escalaCabeca;
  const corpo = new DOMMatrix().translate(CX, CHAO).scale(sc, sc).translate(-CX, -CHAO);
  const nuca = corpo.transformPoint(new DOMPoint(NUCA[0], NUCA[1]));
  const cabeca = new DOMMatrix().translate(nuca.x, nuca.y).scale(sh, sh).translate(-NUCA[0], -NUCA[1]);
  return { corpo, cabeca };
}

/** Desenha a pessoa em 4×, sem os traços finos do rosto (esses entram no tamanho do jogo). */
export function desenharGrande(a: Aparencia): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = LARG * PINTURA; c.height = ALT * PINTURA;
  const x = c.getContext('2d')!;
  const rnd = sorteio(a.semente);
  const pele = rampa(a.pele, 0.9, 15), cab = rampa(a.cabelo.cor, 0.7);
  const T0 = transformacoes(a), k = PINTURA / ESCALA;
  const T = { corpo: new DOMMatrix().scale(k, k).multiply(T0.corpo), cabeca: new DOMMatrix().scale(k, k).multiply(T0.cabeca) };
  const nu = a.topo.tipo === 'regata' ? 'inteiro' : a.topo.tipo === 'camiseta' || a.topo.tipo === 'listrado' ? 'antebraco' : 'nada';

  x.setTransform(T.cabeca); cabeloAtras(x, a, cab, rnd);
  x.setTransform(T.corpo);
  if (a.baixo.tipo === 'bermuda') pernasPele(x, a, pele);
  calca(x, a);
  calcados(x, a, pele);
  cel(x, curva(ajustar(a, [[176, 150], [208, 150], [210, 196], [174, 196]]), true, 0.2), pele, { luz: 0, sombra: 10, funda: 0 });
  bracosEMaos(x, a, pele, nu);
  roupaDeCima(x, a);
  enfeitesDoCorpo(x, a);
  x.setTransform(T.cabeca);
  x.fillStyle = pele.sombra; x.fillRect(176, 150, 34, 24);
  cabeca(x, a, pele, cab, rnd);
  x.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}

/** Onde fica um ponto da cabeça (em 4×) no pixel do jogo, depois da transformação da cabeça. */
function noJogo(a: Aparencia, xh: number, yh: number): [number, number] {
  const p = transformacoes(a).cabeca.transformPoint(new DOMPoint(xh, yh));
  return [Math.round(p.x / ESCALA), Math.round(p.y / ESCALA)];
}

/** Os traços do rosto, pixel a pixel no tamanho do jogo (por cima da base já pixelizada). */
export function detalhar(d: ImageData, a: Aparencia): void {
  const pele = rampa(a.pele, 0.9, 15), cab = rampa(a.cabelo.cor, 0.7);
  const cilio = misturar(rampa(a.sexo === 'f' || a.idade === 'velho' ? '#1b1a20' : a.cabelo.cor, 0.7).contorno, '#120a08', 0.5);
  const branco = misturar('#efe6da', a.pele, 0.15);
  const f = a.sexo === 'f';
  const labioCima = misturar(pele.sombra, '#9a3a3a', f ? 0.55 : 0.35), labioBaixo = misturar(pele.base, '#c87470', f ? 0.55 : 0.35);
  const sobr = a.idade === 'velho' ? misturar(cab.base, '#d0cfcb', 0.5) : cab.base;
  const [ox, oy] = noJogo(a, 192, 116); // entre os olhos: x 48, y 29 no adulto
  const P = (dx: number, dy: number, c: string, al = 1) => px(d, ox + dx, oy + dy, c, al);
  // sobrancelhas
  for (let i = -7; i <= -3; i++) P(i, -2, sobr, f ? 0.8 : 1);
  for (let i = 3; i <= 7; i++) P(i, -2, sobr, f ? 0.8 : 1);
  if (!f) { P(-8, -1, sobr); P(8, -1, sobr); }
  // olhos
  for (const [x0, dir] of [[-7, 1], [3, -1]] as [number, number][]) {
    const X = (i: number) => dir > 0 ? x0 + i : x0 + 4 - i;
    if (a.piscando) { for (let i = 0; i < 5; i++) P(X(i), 1, cilio); continue; }
    for (let i = 0; i < 5; i++) P(X(i), 0, cilio);
    P(X(4), 0, pele.funda);
    if (f) P(dir > 0 ? x0 - 1 : x0 + 5, -1, cilio);
    P(X(0), 1, branco); P(X(1), 1, a.olhos); P(X(2), 1, '#0c0806'); P(X(3), 1, branco); P(X(4), 1, pele.sombra);
    for (let i = 1; i < 4; i++) P(X(i), 2, pele.sombra, 0.55);
    if (a.idade === 'velho') { P(X(0), 3, pele.funda, 0.5); P(X(4), 3, pele.funda, 0.5); }
  }
  // nariz
  for (let y = 2; y <= 5; y++) P(-1, y, pele.luz, 0.8);
  for (let y = 3; y <= 6; y++) P(1, y, pele.sombra);
  P(-2, 6, pele.funda); P(0, 6, pele.base); P(2, 6, pele.funda); P(-1, 6, pele.sombra);
  for (let i = -2; i <= 1; i++) P(i, 7, pele.sombra, 0.7);
  if (a.idade === 'velho') { P(-4, 7, pele.funda, 0.6); P(-5, 8, pele.funda, 0.6); P(4, 7, pele.funda, 0.6); P(5, 8, pele.funda, 0.6); }
  // boca
  const by = 9;
  for (let i = -3; i <= 3; i++) P(i, by, labioCima);
  for (let i = -1; i <= 1; i++) P(i, by, pele.contorno);
  for (let i = -2; i <= 2; i++) P(i, by + 1, labioBaixo);
  if (a.boca === 1) { P(-4, by - 1, pele.contorno, 0.8); P(4, by - 1, pele.contorno, 0.8); }
  if (a.boca === 2) for (let i = -2; i <= 2; i++) P(i, by + 1, labioCima);
  if (a.boca === 3) P(4, by - 1, pele.contorno, 0.8);
  for (let i = -2; i <= 2; i++) P(i, by + 3, pele.sombra, 0.6);
  // óculos
  if (a.oculos) {
    const aro = a.oculos === 'escuro' ? '#141418' : '#2b2b30';
    for (const x0 of [-8, 2]) {
      for (let i = 0; i < 7; i++) { P(x0 + i, -1, aro); P(x0 + i, 3, aro); }
      for (let j = 0; j < 3; j++) { P(x0, j, aro); P(x0 + 6, j, aro); }
      if (a.oculos === 'escuro') for (let i = 1; i < 6; i++) for (let j = 0; j < 3; j++) P(x0 + i, j, j === 0 && i < 3 ? '#5a5f70' : '#1c1d24');
    }
    P(-1, 0, aro); P(0, 0, aro); P(1, 0, aro);
  }
  if (a.cicatriz) { P(4, 2, pele.funda); P(5, 3, pele.funda); P(6, 4, pele.funda); P(5, 4, pele.luz, 0.6); }
  if (a.brinco) { const [ex, ey] = noJogo(a, f ? 155 : 152, 134); px(d, ex, ey, '#e2b64a'); }
}

/** A base pixelizada (corpo, roupa, cabelo), ainda sem os traços do rosto. */
export function desenharBase(a: Aparencia): ImageData {
  const d = reduzir(desenharGrande(a), LARG, ALT);
  quantizar(d, 40);
  contornar(d, 0.55);
  return d;
}

/** A pessoa pixelizada: 96×224 pixels do jogo. */
export function desenharPessoa(a: Aparencia): ImageData {
  const d = desenharBase(a);
  detalhar(d, a);
  return d;
}

/** O quadrado do retrato no pixel do jogo: a cabeça com um pouco de ombro. */
export function quadroRetrato(a: Aparencia): { x: number; y: number; lado: number } {
  const [cx, cy] = noJogo(a, 192, 118);
  const lado = Math.round(48 * Math.max(0.75, a.escalaCabeca));
  return { x: cx - Math.round(lado / 2), y: Math.max(0, cy - Math.round(lado * 0.48)), lado };
}
