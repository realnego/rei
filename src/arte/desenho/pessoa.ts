// O desenhista de pessoas (estilo temporário, aprovado pelo dono como base): pixel art de
// streetwear de frente, corpo magro, cabeça com ~15% da altura, ombro caído, cintura alta, calça
// reta larga, sombra em faixas chapadas, contorno fino, rosto pixel a pixel no tamanho do jogo.
// O corpo é pintado em 4× (384×896) e reduzido para a caixa do jogo, 96×224.
// Implementa: design/arte/guia-personagens.md.
import {
  alfa, amostrar, cel, contornar, curva, dentro, elipse, espelho, faixa, misturar, px, quantizar, rampa, reduzir, sorteio,
  type Ctx, type Ponto, type Rampa,
} from './pincel';

export const ESCALA = 4, LARG = 96, ALT = 224;
/** A tela de pintura de verdade: 2× o pixel do jogo (as coordenadas continuam em 4×, com escala ½). */
const PINTURA = 2;
const CX = 192, CHAO = 888, NUCA: Ponto = [192, 190];

export type Sexo = 'm' | 'f';
export type Idade = 'crianca' | 'jovem' | 'adulto' | 'velho';
export type EstiloCabelo = 'franja' | 'raspado' | 'black' | 'twists' | 'nago' | 'careca' | 'lateral' | 'longo' | 'cacheado' | 'trancas' | 'coque' | 'chanel';
export type Topo = 'camiseta' | 'moletom' | 'camisa' | 'regata' | 'puffer' | 'jaleco' | 'farda' | 'listrado' | 'nenhum';
export type Baixo = 'calca' | 'cargo' | 'bermuda' | 'moletom' | 'jardineira';
export type Calcado = 'tenis' | 'coturno' | 'chinelo' | 'cano' | 'runner' | 'molinha' | 'descalco';
export type Chapeu = 'bone' | 'bandana' | 'quepe' | 'capacete' | 'touca' | 'bucket' | 'touca_listrada';
export type Jaqueta = 'moletom' | 'bomber' | 'cortavento' | 'puffer' | 'college' | 'couro';
/** Padrão do pano: listras finas, listras largas, gola e punho de outra cor, logo no peito, número,
 *  faixa lateral, retalhos coloridos, estampa tribal. */
export type Padrao = 'listras' | 'listras_largas' | 'gola' | 'logo' | 'numero' | 'faixa' | 'patchwork' | 'tribal';
/** O símbolo da marca na peça: redemoinho (Ciclone), folha (SemWay), ☑️ (Mike). */
export type Logo = { marca: string; cor: string };

/** Desenha o símbolo da marca, centrado em (cx, cy), em 4×. `k` é o tamanho (1 = no peito). */
export function logoMarca(x: Ctx, l: Logo | undefined, cx: number, cy: number, k = 1): void {
  if (!l) return;
  const escuro = '#141216';
  x.save(); x.translate(cx, cy); x.scale(k, k); x.lineCap = 'round'; x.lineJoin = 'round';
  if (l.marca === 'ciclone') {
    const p = new Path2D();
    for (let a = 0; a < 2.6 * Math.PI; a += 0.12) { const r = 2 + a * 1.75; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.lineWidth = 9; x.strokeStyle = escuro; x.stroke(p);
    x.lineWidth = 5; x.strokeStyle = l.cor; x.stroke(p);
  } else if (l.marca === 'semway') {
    // folha de bordo 🍁: três lobos grandes, dois pequenos e o cabinho
    const meia: [number, number][] = [[0, -16], [4, -8], [9, -11], [8, -3], [15, -5], [12, 1], [14, 3], [6, 6], [7, 9], [1, 7]];
    const p = new Path2D();
    for (const [a, b] of meia) p.lineTo(a, b);
    p.lineTo(1.5, 15); p.lineTo(-1.5, 15);
    for (const [a, b] of [...meia].reverse()) p.lineTo(-a, b);
    p.closePath();
    x.lineWidth = 5; x.strokeStyle = escuro; x.stroke(p); x.fillStyle = l.cor; x.fill(p);
  } else if (l.marca === 'mike') {
    x.lineWidth = 6; x.strokeStyle = escuro; x.strokeRect(-11, -11, 22, 22);
    x.lineWidth = 3.5; x.strokeStyle = l.cor; x.strokeRect(-11, -11, 22, 22);
    const c = new Path2D(); c.moveTo(-6, 0); c.lineTo(-1, 6); c.lineTo(9, -7);
    x.lineWidth = 7; x.strokeStyle = escuro; x.stroke(c); x.lineWidth = 4; x.strokeStyle = l.cor; x.stroke(c);
  }
  x.restore();
}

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
  topo: { tipo: Topo; cor: string; cor2?: string; padrao?: Padrao; logo?: Logo };
  /** Jaqueta por cima da camisa (a camisa aparece na abertura das jaquetas abertas). */
  jaqueta?: { tipo: Jaqueta; cor: string; cor2?: string; logo?: Logo } | null;
  baixo: { tipo: Baixo; cor: string; cor2?: string; padrao?: Padrao; logo?: Logo };
  calcado: { tipo: Calcado; cor: string; cor2?: string; sola: string; logo?: Logo };
  chapeu: { tipo: Chapeu; cor: string; cor2?: string; logo?: Logo } | null;
  oculos: 'grau' | 'escuro' | null;
  brinco: boolean;
  corrente: 'ouro' | 'prata' | 'contas' | null;
  /** Quanto mais grossa a corrente, mais chama atenção. */
  espessura?: 'fina' | 'media' | 'grossa' | 'pesada';
  pingente?: boolean;
  relogio?: string | null;
  anel?: string | null;
  bolsa?: { tipo: 'transversal' | 'pochete'; cor: string; logo?: Logo } | null;
  gravata: string | null;
  cicatriz: boolean;
  barriga: boolean;
  /** 0 neutra, 1 sorriso, 2 séria, 3 de canto. */
  boca: number;
  piscando: boolean;
  semente: string;
  /** Expressão do momento (não muda quem a pessoa é: fica fora da semente). */
  expr?: Expressao;
  /** Rugas pela idade: 0 nenhuma, 1 pés de galinha, 2 testa e bigode chinês, 3 bem marcadas. */
  rugas?: number;
}

/** As 11 expressões. Mostram o que a pessoa deixa ver, nunca o que ela esconde. */
export const EXPRESSOES = ['neutro', 'feliz', 'sorridente', 'triste', 'irritado', 'surpreso', 'preocupado', 'cansado', 'envergonhado', 'desconfiado', 'emocionado'] as const;
export type Expressao = typeof EXPRESSOES[number];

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

/** Textura de padrão do pano (listras, retalhos), em coordenadas de 4×. */
function textura(x: Ctx, cor: string, cor2: string | undefined, p: Padrao | undefined): CanvasPattern | null {
  if (!p || !cor2) return null;
  const c = document.createElement('canvas'), q = c.getContext('2d')!;
  if (p === 'listras') { c.width = 8; c.height = 20; q.fillStyle = cor; q.fillRect(0, 0, 8, 20); q.fillStyle = cor2; q.fillRect(0, 0, 8, 8); }
  else if (p === 'listras_largas') { c.width = 8; c.height = 44; q.fillStyle = cor; q.fillRect(0, 0, 8, 44); q.fillStyle = cor2; q.fillRect(0, 0, 8, 18); }
  else if (p === 'patchwork') {
    c.width = 56; c.height = 56;
    const cs = [cor, cor2, misturar(cor, '#2f6b3a', 0.6), misturar(cor2, '#1d1d22', 0.35)];
    cs.forEach((k, i) => { q.fillStyle = k; q.fillRect((i % 2) * 28, (i >> 1) * 28, 28, 28); });
    q.strokeStyle = misturar(cor2, '#1d1d22', 0.6); q.lineWidth = 3;
    q.beginPath(); for (let i = 0; i < 56; i += 8) { q.moveTo(i, 14); q.lineTo(i + 4, 8); q.lineTo(i + 8, 14); } q.stroke();
  } else return null;
  return x.createPattern(c, 'repeat');
}

function calca(x: Ctx, a: Aparencia): void {
  const b = a.baixo, r = rampa(b.cor, 0.8, 250, 0.75), curta = b.tipo === 'bermuda', punho = b.tipo === 'moletom';
  const fim = curta ? 640 : 842, fim2 = curta ? 650 : 848, fora = punho ? 96 : 86, dentroX = punho ? 178 : 182;
  const f = curva(ajustar(a, [
    [100, 384], [94, 450], [90, 560], [88, curta ? 630 : 720], [fora, fim], [124, fim2], [dentroX, fim], [182, curta ? 620 : 700], [184, 590], [192, 540],
    [200, 590], [202, curta ? 620 : 700], [384 - dentroX, fim], [260, fim2], [384 - fora, fim], [296, curta ? 630 : 720], [294, 560], [290, 450], [284, 384],
  ]), true, 0.35);
  cel(x, f, r, { luz: 10, sombra: 22, funda: 7, textura: textura(x, b.cor, b.cor2, b.padrao) });
  dentro(x, f, () => {
    vinco(x, ajustar(a, [[142, 600], [140, 720], [138, fim - 10]]), r, 6);
    vinco(x, ajustar(a, [[246, 590], [250, 720], [252, fim - 10]]), r, 7);
    x.fillStyle = alfa(r.sombra, 0.8); x.fill(curva(ajustar(a, [[170, 560], [182, 600], [182, fim], [170, fim]]), true, 0).p);
    x.strokeStyle = alfa(b.tipo === 'calca' || b.tipo === 'jardineira' ? '#b9a072' : r.luz, 0.7); x.lineWidth = 2.5;
    x.stroke(curva([[192, 408], [192, 500]], false).p);
    for (const s of par(a, [[108, 410], [130, 436], [150, 446]])) x.stroke(curva(s, false).p);
    if (b.tipo === 'cargo') for (const p of par(a, [[90, 560], [116, 556], [118, 624], [92, 628]])) cel(x, curva(p, true, 0.1), r, { luz: 3, sombra: 6, funda: 2 });
    if (b.padrao === 'faixa' && b.cor2) for (const s of par(a, [[94, 410], [90, 560], [88, 720], [fora + 2, fim - 4]])) traco(x, s, 9, b.cor2);
    if (b.padrao === 'tribal' && b.cor2) for (const s of par(a, [[110, 640], [130, 670], [104, 710], [132, 750], [106, 790], [128, 820]])) { traco(x, s, 5, b.cor2); traco(x, s.map(([px2, py]) => [px2 + 18, py + 12] as Ponto), 3, b.cor2); }
    if (b.logo) logoMarca(x, b.logo, ajustar(a, [[130, 470]])[0][0], 470, 1.05);
    if (punho) { x.fillStyle = r.sombra; for (const [x0, x1] of [[96, 178], [206, 288]]) x.fillRect(x0, 818, x1 - x0, 22); }
    else if (!curta) { x.fillStyle = r.sombra; x.fillRect(90, 818, 96, 8); x.fillRect(198, 818, 96, 8); }
  });
}

function calcados(x: Ctx, a: Aparencia, pele: Rampa): void {
  const c = a.calcado, r = rampa(c.cor, 0.6), sola = rampa(c.sola), cor2 = c.cor2;
  for (const [lado, pe] of par(a, [[76, 852], [84, 822], [132, 810], [178, 818], [192, 848], [188, 868], [80, 868]]).entries()) {
    const e0 = Math.min(pe[0][0], pe[4][0]) - 4, e1 = Math.max(pe[0][0], pe[4][0]) + 4, meio = (e0 + e1) / 2;
    if (c.tipo === 'descalco') { cel(x, curva([[e0 + 8, 848], [e1 - 8, 848], [e1 - 2, 880], [e0 + 2, 880]], true, 0.4), pele, { luz: 4, sombra: 8, funda: 3 }); continue; }
    if (c.tipo === 'chinelo') {
      cel(x, curva([[e0 + 8, 846], [e1 - 8, 846], [e1 - 2, 872], [e0 + 2, 872]], true, 0.4), pele, { luz: 4, sombra: 8, funda: 3 });
      cel(x, curva([[e0, 868], [e1, 868], [e1, 880], [e0, 880]], true, 0.3), r, { luz: 2, sombra: 4, funda: 2 });
      traco(x, [[e0 + 14, 866], [meio, 850], [e1 - 14, 866]], 6, r.base);
      if (c.logo) logoMarca(x, c.logo, meio, 858, 0.45);
      continue;
    }
    const alto = c.tipo === 'coturno' || c.tipo === 'cano';
    const forma: Ponto[] = c.tipo === 'cano'
      ? [[e0 + 6, 858], [e0 + 10, 800], [meio - 6, 790], [e1 - 14, 800], [e1 - 4, 840], [e1, 864], [e0 + 2, 866]]
      : alto ? pe : pe.map(([px2, py]) => [px2, Math.max(py, 830)] as Ponto);
    const s = curva(forma, true, 0.45);
    cel(x, s, r, { luz: 6, sombra: 16, funda: 4 });
    dentro(x, s, () => {
      x.fillStyle = alfa(r.luz, 0.95); x.fill(elipse(meio - 6, 846, 18, 6, -0.2).p);
      const cadarco = alfa(misturar(c.cor, '#ffffff', 0.75), 0.95);
      if (c.tipo === 'cano' && cor2) {
        x.fillStyle = cor2; x.fill(curva([[e0, 860], [e0 + 8, 820], [meio - 10, 830], [meio, 864]], true, 0.4).p);
        x.fill(curva([[e0 + 10, 802], [meio - 6, 792], [e1 - 14, 802], [e1 - 14, 814], [e0 + 10, 814]], true, 0.3).p);
        for (let i = 0; i < 4; i++) traco(x, [[meio - 12, 812 + i * 10], [meio + 10, 810 + i * 10]], 3, cadarco);
      } else if (c.tipo === 'runner') {
        if (cor2) traco(x, [[e0 + 10, 852], [meio, 838], [e1 - 8, 846]], 6, cor2);
        for (let i = 0; i < 3; i++) traco(x, [[meio - 14, 834 + i * 6], [meio + 10, 832 + i * 6]], 3, cadarco);
      } else if (c.tipo === 'molinha' && cor2) {
        for (let i = 0; i < 3; i++) traco(x, [[e0 + 6, 852 - i * 7], [e0 + 30, 842 - i * 7], [meio, 850 - i * 7], [e1 - 16, 840 - i * 7]], 3, cor2);
      } else if (!alto) {
        for (let i = 0; i < 3; i++) traco(x, [[meio - 14, 834 + i * 6], [meio + 12, 832 + i * 6]], 3, cadarco);
      }
    });
    if (c.logo) dentro(x, s, () => logoMarca(x, c.logo, lado ? meio + 14 : meio - 14, c.tipo === 'cano' ? 828 : 846, 0.55));
    const solaAlta = alto ? 856 : 862;
    const so = curva([[e0, solaAlta], [e1, solaAlta], [e1, 876], [e1 - 6, 886], [e0 + 6, 886], [e0, 876]], true, 0.3);
    cel(x, so, sola, { luz: 4, sombra: 8, funda: 3 });
    dentro(x, so, () => {
      if (c.tipo === 'coturno') { x.fillStyle = sola.funda; for (let i = 0; i < 7; i++) x.fillRect(e0 + 4 + i * 18, 878, 9, 8); }
      if (c.tipo === 'runner' || c.tipo === 'molinha') { x.fillStyle = alfa('#bfe3f0', 0.9); x.fill(elipse(lado ? e1 - 24 : e0 + 24, 872, 12, 6).p); }
    });
  }
}

/** Braço de pele (camiseta, regata, sem camisa) e as mãos. */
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

type Peca = { tipo: Topo | Jaqueta; cor: string; cor2?: string; padrao?: Padrao };

/** Uma peça de cima: a camisa, ou a jaqueta por cima dela. */
function pecaDeCima(x: Ctx, a: Aparencia, pc: Peca, jaqueta: boolean, pele: Rampa): void {
  const t = pc.tipo, r = rampa(pc.cor, 0.9), escura = rampa(misturar(pc.cor, '#111114', 0.6), 0.7);
  if (t === 'nenhum') {
    // sem camisa: o tronco de pele
    const tronco = curva(ajustar(a, [[160, 188], [128, 204], [112, 240], [114, 320], [118, 398], [192, 404], [266, 398], [270, 320], [272, 240], [256, 204], [224, 188], [192, 196]]), true, 0.4);
    cel(x, tronco, pele, { luz: 10, sombra: 22, funda: 7 });
    dentro(x, tronco, () => { traco(x, [[150, 262], [176, 272], [192, 268]], 4, pele.sombra); traco(x, [[234, 262], [208, 272], [192, 268]], 4, pele.sombra); traco(x, [[192, 290], [192, 380]], 3, alfa(pele.sombra, 0.7)); });
    return;
  }
  const longa = jaqueta || (t !== 'camiseta' && t !== 'regata' && t !== 'listrado');
  const largo = t === 'puffer' ? 10 : jaqueta ? 5 : 0;
  const tex = t === 'listrado' ? textura(x, '#ece8df', '#26252b', 'listras') : textura(x, pc.cor, pc.cor2, pc.padrao);
  const manga2 = t === 'college' && pc.cor2 ? rampa(pc.cor2, 0.9) : t === 'cortavento' && pc.cor2 ? r : r;
  // mangas
  if (t !== 'regata') {
    for (const m of par(a, longa
      ? [[118, 200], [94 - largo, 212], [76 - largo, 248], [62 - largo, 310], [54 - largo, 372], [58 - largo, 420], [66, 450], [104, 452], [108 + largo / 2, 420], [110, 360], [110, 300], [114, 246]]
      : [[118, 200], [94, 212], [78, 246], [70, 290], [74, 306], [112, 304], [112, 260], [116, 230]])) {
      const manga = curva(m, true, 0.4);
      cel(x, manga, manga2, { luz: 8, sombra: 18, funda: 6, textura: t === 'college' ? null : tex });
      dentro(x, manga, () => {
        if (longa) { traco(x, [[m[3][0] + 10, 330], [m[3][0] + 30, 346]], 6, manga2.sombra); traco(x, [[m[4][0] + 8, 388], [m[4][0] + 34, 402]], 6, manga2.sombra); }
        if (t === 'puffer') for (let y = 250; y < 440; y += 34) traco(x, [[40, y], [130, y + 6]], 4, r.sombra);
        if (t === 'cortavento' && pc.cor2) { x.fillStyle = pc.cor2; x.fillRect(40, 196, 300, 70); }
        if (t === 'farda') { x.fillStyle = '#c8a23c'; x.fill(elipse(m[2][0] + 18, 262, 9, 11).p); }
        if (!longa && pc.padrao === 'gola' && pc.cor2) { x.fillStyle = pc.cor2; x.fill(curva([[66, 286], [116, 300], [116, 312], [66, 300]], true, 0).p); }
      });
    }
    if (longa) {
      const punho = t === 'college' && pc.cor2 ? rampa(pc.cor, 0.9) : t === 'moletom' || t === 'puffer' || t === 'bomber' ? escura : r;
      for (const p of par(a, [[64, 444], [106, 446], [104, 470], [66, 468]])) cel(x, curva(p, true, 0.2), punho, { luz: 4, sombra: 10, funda: 3 });
    }
  }
  if (t === 'regata') {
    const reg = curva(ajustar(a, [[160, 188], [136, 214], [128, 260], [120, 320], [116, 398], [192, 404], [268, 398], [264, 320], [256, 260], [248, 214], [224, 188], [192, 214]]), true, 0.4);
    cel(x, reg, r, { luz: 10, sombra: 22, funda: 7, baixo: 10, textura: tex });
    if (pc.padrao === 'numero' && pc.cor2) dentro(x, reg, () => numero(x, pc.cor2!, r.funda));
    const lgR = (pc as { logo?: Logo }).logo;
    if (lgR) dentro(x, reg, () => logoMarca(x, lgR, pc.padrao === 'numero' ? 224 : 228, pc.padrao === 'numero' ? 238 : 264, pc.padrao === 'numero' ? 0.75 : 1.3));
    if (pc.cor2 && pc.padrao === 'numero') traco(x, ajustar(a, [[160, 190], [192, 216], [224, 190]]), 6, pc.cor2);
    return;
  }
  const comprido = t === 'jaleco' ? 600 : 398;
  const corpo = curva(ajustar(a, [
    [170, 186], [140, 194], [116, 206], [106 - largo, 240], [106 - largo, 300], [106 - largo, 350], [104 - largo, comprido - 6], [192, comprido],
    [280 + largo, comprido - 6], [278 + largo, 350], [278 + largo, 300], [278 + largo, 240], [268, 206], [244, 194], [214, 186], [192, 210],
  ]), true, 0.4);
  cel(x, corpo, r, { luz: 10, sombra: 24, funda: 7, baixo: 10, textura: tex });
  const aberta = t === 'bomber' || t === 'couro' || t === 'college';
  dentro(x, corpo, () => {
    for (const [pts, w] of [
      [[[140, 250], [148, 320], [144, 380]], 6], [[[244, 250], [238, 320], [242, 380]], 6],
      [[[118, 370], [150, 386], [176, 390]], 5], [[[266, 370], [236, 386], [208, 390]], 5],
    ] as [Ponto[], number][]) traco(x, ajustar(a, pts), w, r.sombra);
    if (t === 'puffer') for (let y = 236; y < 400; y += 34) traco(x, [[96, y], [288, y + 4]], 4, r.sombra);
    if (t === 'cortavento' && pc.cor2) { x.fillStyle = pc.cor2; x.fillRect(90, 196, 210, 70); traco(x, [[90, 266], [300, 266]], 4, r.funda); }
    if (t === 'camisa' || t === 'farda' || t === 'jaleco') {
      traco(x, [[195, 214], [196, comprido]], 4, r.funda);
      for (let y = 250; y < comprido - 10; y += 46) { x.fillStyle = misturar(pc.cor, '#ffffff', 0.6); x.beginPath(); x.arc(201, y, 3.5, 0, 7); x.fill(); }
    }
    if (t === 'farda') for (const b of par(a, [[132, 250], [170, 250], [170, 290], [132, 290]])) cel(x, curva(b, true, 0), r, { luz: 2, sombra: 4, funda: 2 });
    if (t === 'jaleco') { x.fillStyle = rampa('#5b7fa8').base; x.fill(curva([[176, 196], [208, 196], [204, 420], [180, 420]], true, 0.2).p); }
    if (t === 'puffer' || t === 'cortavento' || t === 'moletom') traco(x, [[192, 200], [192, comprido]], 4, r.funda);
    if (t === 'moletom' && jaqueta) cel(x, curva([[146, 316], [238, 316], [246, 384], [138, 384]], true, 0.3), r, { luz: 4, sombra: 8, funda: 3 });
    if (aberta) {
      // jaqueta aberta: a camisa aparece no meio
      const cam = rampa(a.topo.cor, 0.9);
      x.fillStyle = a.topo.tipo === 'nenhum' ? rampa(a.pele, 0.9, 15).base : cam.base;
      x.fill(curva([[176, 188], [208, 188], [206, 398], [178, 398]], true, 0.1).p);
      x.fillStyle = alfa(cam.sombra, 0.6); x.fillRect(200, 188, 8, 210);
      traco(x, [[176, 190], [178, 398]], 5, r.funda); traco(x, [[208, 190], [206, 398]], 5, r.funda);
    }
    if (t === 'bomber' || t === 'college') { x.fillStyle = escura.base; x.fillRect(90, 380, 210, 20); }
    if (t === 'college' && pc.cor2) { for (const y of [384, 392]) traco(x, [[90, y], [300, y]], 2.5, misturar(pc.cor2, '#ffffff', 0.6)); for (let y = 230; y < 380; y += 36) { x.fillStyle = '#efeae0'; x.fill(elipse(214, y, 4, 4).p); } }
    if (pc.padrao === 'logo' && pc.cor2) logoPeito(x, pc.cor2, r.funda);
    if (pc.padrao === 'numero' && pc.cor2) numero(x, pc.cor2, r.funda);
    const lg = (pc as { logo?: Logo }).logo;
    if (lg && !(pc.padrao === 'numero')) logoMarca(x, lg, jaqueta ? 238 : 230, jaqueta ? 252 : 262, jaqueta ? 1.2 : 1.35);
    if (lg && pc.padrao === 'numero') logoMarca(x, lg, 222, 236, 0.6);
  });
  // gola
  if (t === 'couro') for (const g of par(a, [[166, 186], [190, 250], [176, 256], [146, 208]])) cel(x, curva(g), r, { luz: 4, sombra: 8, funda: 3 });
  else if (t === 'camisa' || t === 'farda' || t === 'jaleco' || t === 'puffer' || t === 'cortavento' || t === 'bomber' || t === 'college') {
    for (const g of par(a, t === 'puffer' || t === 'cortavento' || t === 'bomber' || t === 'college' ? [[160, 176], [192, 182], [192, 214], [160, 200]] : [[164, 188], [192, 226], [178, 236], [148, 206]])) {
      cel(x, curva(g), t === 'bomber' || t === 'college' ? escura : t === 'cortavento' && pc.cor2 ? rampa(pc.cor2, 0.9) : r, { luz: 4, sombra: 8, funda: 3 });
    }
  } else if (t === 'moletom' && jaqueta) {
    // capuz caído atrás do pescoço, com os cordões
    cel(x, curva([[146, 206], [154, 176], [192, 166], [230, 176], [238, 206], [216, 198], [192, 214], [168, 198]], true, 0.35), r, { luz: 6, sombra: 10, funda: 3 });
    traco(x, [[184, 214], [182, 262]], 3, misturar(pc.cor2 ?? pc.cor, '#ffffff', 0.7)); traco(x, [[200, 214], [202, 262]], 3, misturar(pc.cor2 ?? pc.cor, '#ffffff', 0.7));
  } else dentro(x, corpo, () => {
    const g = pc.padrao === 'gola' && pc.cor2 ? pc.cor2 : escura.base;
    x.fillStyle = g; x.fill(curva([[166, 186], [192, 224], [218, 186], [206, 188], [192, 208], [178, 188]], true, 0.2).p);
  });
}

/** O logo no peito (a marca da peça), do lado esquerdo de quem olha a pessoa. */
function logoPeito(x: Ctx, cor: string, contorno: string): void {
  x.fillStyle = contorno; x.fill(elipse(228, 254, 15, 11).p);
  x.fillStyle = cor; x.fill(elipse(228, 254, 12, 8).p);
  x.strokeStyle = contorno; x.lineWidth = 3; x.beginPath(); x.arc(228, 254, 5, 0.3, 5.6); x.stroke();
}

/** O número da regata de basquete. */
function numero(x: Ctx, cor: string, contorno: string): void {
  x.save(); x.font = 'bold 64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 8; x.strokeStyle = contorno; x.strokeText('23', 192, 300);
  x.fillStyle = cor; x.fillText('23', 192, 300); x.restore();
}

function roupaDeCima(x: Ctx, a: Aparencia, pele: Rampa): void {
  pecaDeCima(x, a, a.topo, false, pele);
  // jardineira: por cima da camisa e do moletom; por baixo das jaquetas abertas e fechadas de zíper
  const porCima = a.jaqueta?.tipo === 'moletom';
  if (a.jaqueta && !porCima) { jardineira(x, a); pecaDeCima(x, a, a.jaqueta, true, pele); return; }
  if (a.jaqueta) pecaDeCima(x, a, a.jaqueta, true, pele);
  jardineira(x, a);
}

/** O peitilho e as alças da jardineira. */
function jardineira(x: Ctx, a: Aparencia): void {
  if (a.baixo.tipo !== 'jardineira') return;
  const r = rampa(a.baixo.cor, 0.8, 250, 0.75);
  for (const s of par(a, [[154, 300], [150, 250], [146, 200]])) traco(x, s, 14, r.base);
  cel(x, curva(ajustar(a, [[148, 294], [236, 294], [240, 400], [144, 400]]), true, 0.1), r, { luz: 6, sombra: 12, funda: 4 });
  for (const px2 of [156, 228]) { x.fillStyle = '#d9a93a'; x.fill(elipse(px2, 304, 5, 5).p); }
  cel(x, curva([[170, 320], [214, 320], [212, 360], [172, 360]], true, 0.1), r, { luz: 2, sombra: 4, funda: 2 });
}

function enfeitesDoCorpo(x: Ctx, a: Aparencia): void {
  const t = a.topo.tipo, fechada = a.jaqueta && (a.jaqueta.tipo === 'puffer' || a.jaqueta.tipo === 'cortavento' || a.jaqueta.tipo === 'moletom');
  if ((t === 'camiseta' || t === 'regata' || t === 'listrado' || t === 'nenhum') && !a.jaqueta && a.baixo.tipo !== 'bermuda' && a.baixo.tipo !== 'jardineira' && a.baixo.tipo !== 'moletom') {
    cel(x, curva(ajustar(a, [[100, 398], [284, 398], [284, 412], [100, 412]]), true, 0), rampa('#18171a', 0.6), { luz: 0, sombra: 0, funda: 0 });
  }
  if (t === 'moletom' && !a.jaqueta) {
    cel(x, curva(ajustar(a, [[100, 386], [284, 386], [284, 408], [100, 408]]), true, 0), rampa('#18171a', 0.6), { luz: 0, sombra: 0, funda: 0 });
    cel(x, curva([[178, 386], [206, 386], [206, 408], [178, 408]], true, 0), rampa('#b9bcc4'), { luz: 3, sombra: 6, funda: 2 });
  }
  if (a.gravata && !fechada) cel(x, curva([[186, 212], [198, 212], [204, 330], [192, 346], [180, 330]], true, 0.2), rampa(a.gravata), { luz: 3, sombra: 6, funda: 2 });
  if (a.corrente && !fechada) {
    const caminho: Ponto[] = [[166, 190], [176, 234], [192, 250], [208, 234], [218, 190]];
    if (a.corrente === 'contas') {
      for (const [px2, py] of amostrar(caminho, 9)) { x.fillStyle = '#4a2c18'; x.fill(elipse(px2, py, 5, 5).p); x.fillStyle = '#8a5a34'; x.fill(elipse(px2 - 1, py - 1, 2.5, 2.5).p); }
    } else {
      const cor = a.corrente === 'ouro' ? '#d9a93a' : '#c9ccd4', w = ({ fina: 2.5, media: 4, grossa: 7, pesada: 10 })[a.espessura ?? 'media'];
      traco(x, caminho.map(([px2, py]) => [px2, py + 2] as Ponto), w + 2.5, rampa(cor).funda);
      traco(x, caminho, w, cor);
      if (w >= 7) traco(x, caminho.map(([px2, py]) => [px2 - 1.5, py - 1.5] as Ponto), 2, misturar(cor, '#ffffff', 0.6));
      if (a.pingente) { cel(x, curva([[188, 248], [196, 248], [196, 282], [188, 282]], true, 0), rampa(cor), { luz: 2, sombra: 3, funda: 1 }); cel(x, curva([[180, 258], [204, 258], [204, 266], [180, 266]], true, 0), rampa(cor), { luz: 2, sombra: 3, funda: 1 }); }
    }
  }
  if (a.bolsa) {
    const r = rampa(a.bolsa.cor, 0.8);
    if (a.bolsa.tipo === 'transversal') {
      traco(x, ajustar(a, [[248, 200], [200, 300], [140, 400]]), 9, r.funda);
      cel(x, curva(ajustar(a, [[104, 384], [158, 380], [160, 440], [106, 444]]), true, 0.2), r, { luz: 4, sombra: 10, funda: 3 });
      traco(x, ajustar(a, [[106, 398], [158, 394]]), 4, r.funda);
      if (a.bolsa.logo) logoMarca(x, a.bolsa.logo, ajustar(a, [[132, 420]])[0][0], 420, 0.7);
    } else {
      traco(x, ajustar(a, [[136, 214], [192, 290], [252, 360]]), 8, r.funda);
      cel(x, curva(ajustar(a, [[170, 300], [232, 300], [236, 340], [168, 340]]), true, 0.3), r, { luz: 4, sombra: 8, funda: 3 });
      traco(x, ajustar(a, [[174, 312], [228, 312]]), 3, '#d9d9d9');
      if (a.bolsa.logo) logoMarca(x, a.bolsa.logo, ajustar(a, [[214, 326]])[0][0], 326, 0.6);
    }
  }
  if (a.relogio) {
    const r = rampa(a.relogio, 0.7);
    cel(x, curva(ajustar(a, [[64, 458], [104, 460], [104, 476], [64, 474]]), true, 0.1), r, { luz: 3, sombra: 5, funda: 2 });
    x.fillStyle = misturar(a.relogio, '#ffffff', 0.55); x.fill(curva(ajustar(a, [[76, 460], [92, 460], [92, 474], [76, 474]]), true, 0).p);
  }
}

// ---------- cabeça ----------

const ROSTO: Ponto[] = [
  [192, 64], [214, 68], [228, 86], [232, 114], [229, 140], [220, 160], [206, 172], [192, 176], [178, 172],
  [164, 160], [155, 140], [152, 114], [156, 86], [170, 68],
];

/** Com chapéu, nenhum cabelo aparece onde o chapéu está (coque, volume e mechas não furam o chapéu). */
const BORDA_CHAPEU: Record<Chapeu, number> = { bone: 96, quepe: 96, bucket: 106, touca: 94, touca_listrada: 102, capacete: 100, bandana: 94 };
function soPorBaixoDoChapeu(x: Ctx, a: Aparencia, desenho: () => void): void {
  if (!a.chapeu) { desenho(); return; }
  const fundo = BORDA_CHAPEU[a.chapeu.tipo] ?? 96, p = new Path2D();
  // o cabelo sai por baixo da aba numa curva (o volume abre para os lados), não numa linha reta
  p.rect(-600, -600, 1600, 2200);
  p.moveTo(1000, -600); p.lineTo(1000, fundo + 260); p.lineTo(192 + 300, fundo + 260);
  for (let dx = 300; dx >= -300; dx -= 6) { const d = Math.max(0, Math.abs(dx) - 50); p.lineTo(192 + dx, fundo + Math.min(260, d * d / 24)); }
  p.lineTo(-600, fundo + 260); p.lineTo(-600, -600); p.closePath();
  x.save(); x.clip(p, 'evenodd'); desenho(); x.restore();
}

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
  chapeuForma(x, a);
  const t = a.chapeu.tipo, lg = a.chapeu.logo;
  if (lg) logoMarca(x, lg, 192, t === 'bucket' ? 70 : t === 'touca_listrada' || t === 'touca' ? 88 : 66, 1.05);
}

function chapeuForma(x: Ctx, a: Aparencia): void {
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
  } else if (t === 'bucket') {
    cel(x, curva([[128, 108], [150, 84], [234, 84], [256, 108], [236, 116], [148, 116]], true, 0.35), rampa(misturar(a.chapeu.cor, '#000000', 0.15)), { luz: 4, sombra: 8, funda: 3 });
    cel(x, curva([[150, 94], [152, 56], [176, 40], [208, 40], [232, 56], [234, 94]], true, 0.4), r, { luz: 8, sombra: 14, funda: 5 });
  } else if (t === 'touca_listrada') {
    const c2 = document.createElement('canvas'); c2.width = 20; c2.height = 8;
    const q = c2.getContext('2d')!; q.fillStyle = a.chapeu.cor; q.fillRect(0, 0, 20, 8); q.fillStyle = a.chapeu.cor2 ?? '#1d1d22'; q.fillRect(0, 0, 8, 8);
    const f = curva([[150, 102], [146, 58], [168, 30], [216, 30], [238, 58], [234, 102]], true, 0.4);
    cel(x, f, r, { luz: 8, sombra: 14, funda: 5, textura: x.createPattern(c2, 'repeat') });
    cel(x, curva([[146, 82], [238, 82], [238, 104], [146, 104]], true, 0.2), r, { luz: 4, sombra: 8, funda: 3, textura: x.createPattern(c2, 'repeat') });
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
  soPorBaixoDoChapeu(x, a, () => cabeloFrente(x, a, cab, rnd));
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
  const nu = a.jaqueta ? 'nada' : a.topo.tipo === 'regata' || a.topo.tipo === 'nenhum' ? 'inteiro' : a.topo.tipo === 'camiseta' || a.topo.tipo === 'listrado' ? 'antebraco' : 'nada';

  x.setTransform(T.cabeca); soPorBaixoDoChapeu(x, a, () => cabeloAtras(x, a, cab, rnd));
  x.setTransform(T.corpo);
  if (a.baixo.tipo === 'bermuda') pernasPele(x, a, pele);
  calca(x, a);
  calcados(x, a, pele);
  cel(x, curva(ajustar(a, [[176, 150], [208, 150], [210, 196], [174, 196]]), true, 0.2), pele, { luz: 0, sombra: 10, funda: 0 });
  bracosEMaos(x, a, pele, nu);
  roupaDeCima(x, a, pele);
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

/** Onde fica um ponto do corpo (em 4×) no pixel do jogo. */
function noCorpo(a: Aparencia, xc: number, yc: number): [number, number] {
  const p = transformacoes(a).corpo.transformPoint(new DOMPoint(ajustar(a, [[xc, yc]])[0][0], yc));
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
  const e: Expressao = a.expr ?? 'neutro', rg = a.rugas ?? (a.idade === 'velho' ? 3 : 0);
  // sobrancelhas: altura do lado de dentro (perto do nariz) e de fora mudam com a expressão
  const SB: Partial<Record<Expressao, [number, number, number, number]>> = { // [dentro esq, fora esq, dentro dir, fora dir] em y
    triste: [-3, -1, -3, -1], preocupado: [-3, -2, -3, -2], emocionado: [-3, -2, -3, -2], irritado: [-1, -3, -1, -3],
    surpreso: [-3, -3, -3, -3], desconfiado: [-1, -2, -3, -3], envergonhado: [-3, -2, -3, -2], cansado: [-2, -1, -2, -1],
  };
  const [di, fe, dd, fd] = SB[e] ?? [-2, -2, -2, -2];
  for (let i = -7; i <= -3; i++) P(i, Math.round(fe + (di - fe) * (i + 7) / 4), sobr, f ? 0.8 : 1);
  for (let i = 3; i <= 7; i++) P(i, Math.round(dd + (fd - dd) * (i - 3) / 4), sobr, f ? 0.8 : 1);
  if (!f) { P(-8, fe + 1, sobr); P(8, fd + 1, sobr); }
  if (e === 'irritado') { P(-1, -2, pele.funda, 0.6); P(1, -2, pele.funda, 0.6); }
  // olhos
  for (const [x0, dir] of [[-7, 1], [3, -1]] as [number, number][]) {
    const X = (i: number) => dir > 0 ? x0 + i : x0 + 4 - i;
    if (a.piscando || e === 'sorridente') { for (let i = 0; i < 5; i++) P(X(i), 1, cilio); if (e === 'sorridente' && !a.piscando) { P(X(0), 0, cilio, 0.6); P(X(4), 0, cilio, 0.6); } continue; }
    const fecha = e === 'cansado' || (e === 'desconfiado' && dir > 0) || e === 'irritado';
    for (let i = 0; i < 5; i++) P(X(i), 0, fecha ? pele.sombra : cilio);
    if (e === 'surpreso') for (let i = 1; i < 4; i++) P(X(i), -1, cilio);
    P(X(4), 0, pele.funda);
    if (f) P(dir > 0 ? x0 - 1 : x0 + 5, -1, cilio);
    // olhar: envergonhado olha pra baixo; desconfiado de lado
    const ox2 = e === 'desconfiado' ? -dir : 0, iy = e === 'envergonhado' ? 2 : 1;
    P(X(0), 1, fecha ? cilio : branco); P(X(1), 1, branco); P(X(2), 1, branco); P(X(3), 1, branco); P(X(4), 1, pele.sombra);
    P(X(1) + ox2, iy, a.olhos); P(X(2) + ox2, iy, '#0c0806');
    if (fecha) for (let i = 1; i < 4; i++) P(X(i), 1, misturar(cilio, branco, 0.4), 0.7);
    for (let i = 1; i < 4; i++) P(X(i), iy === 2 ? 3 : 2, pele.sombra, 0.55);
    if (e === 'cansado') for (let i = 0; i < 5; i++) P(X(i), 3, pele.funda, 0.45);
    if (e === 'emocionado') { P(X(dir > 0 ? 3 : 1), 3, '#9fd4f0', 0.9); P(X(dir > 0 ? 3 : 1), 4, '#9fd4f0', 0.6); }
    if (rg >= 1) { const px2 = dir > 0 ? x0 - 1 : x0 + 5; P(px2, 1, pele.funda, 0.35 + rg * 0.1); P(px2, 2, pele.funda, 0.3 + rg * 0.1); }
    if (rg >= 3) { P(X(0), 3, pele.funda, 0.5); P(X(4), 3, pele.funda, 0.5); }
  }
  // testa e bochechas
  // rugas da testa só onde é pele (franja e chapéu ficam por cima)
  const ePele = (dx: number, dy: number) => { const X = ox + dx, Y = oy + dy; if (X < 0 || Y < 0 || X >= d.width || Y >= d.height) return false; const k = (Y * d.width + X) * 4, q = d.data, b = parseInt(pele.base.slice(1), 16); return q[k + 3] > 200 && Math.abs(q[k] - (b >> 16)) + Math.abs(q[k + 1] - ((b >> 8) & 255)) + Math.abs(q[k + 2] - (b & 255)) < 90; };
  if (rg >= 2) for (let i = -4; i <= 4; i++) if (i % 3 && ePele(i, -5)) P(i, -5, pele.sombra, 0.25 + rg * 0.08);
  if (rg >= 3) for (let i = -3; i <= 3; i++) if (i % 2 && ePele(i, -7)) P(i, -7, pele.sombra, 0.3);
  if (e === 'envergonhado' || e === 'emocionado') for (const x0 of [-7, 5]) for (let i = 0; i < 3; i++) P(x0 + i, 4, '#e86a6a', 0.35);
  if (e === 'sorridente' || e === 'feliz') { P(-6, 4, pele.luz, 0.5); P(6, 4, pele.luz, 0.5); }
  // nariz
  for (let y = 2; y <= 5; y++) P(-1, y, pele.luz, 0.8);
  for (let y = 3; y <= 6; y++) P(1, y, pele.sombra);
  P(-2, 6, pele.funda); P(0, 6, pele.base); P(2, 6, pele.funda); P(-1, 6, pele.sombra);
  for (let i = -2; i <= 1; i++) P(i, 7, pele.sombra, 0.7);
  if (rg >= 2) { const al = rg >= 3 ? 0.6 : 0.35; P(-4, 7, pele.funda, al); P(-5, 8, pele.funda, al); P(4, 7, pele.funda, al); P(5, 8, pele.funda, al); }
  // boca: o jeito de cada um (a.boca) + a expressão do momento
  const by = 9;
  const bocaE: Partial<Record<Expressao, number>> = { feliz: 1, irritado: 2, desconfiado: 3, cansado: 2, preocupado: 2 };
  const boca = e === 'neutro' ? a.boca : bocaE[e] ?? -1;
  if (e === 'sorridente') {
    for (let i = -3; i <= 3; i++) P(i, by, pele.contorno); for (let i = -2; i <= 2; i++) P(i, by + 1, '#f4efe6'); for (let i = -2; i <= 2; i++) P(i, by + 2, labioBaixo);
    P(-4, by - 1, pele.contorno); P(4, by - 1, pele.contorno);
  } else if (e === 'surpreso') {
    for (let i = -1; i <= 1; i++) { P(i, by, labioCima); P(i, by + 2, labioBaixo); } P(-2, by + 1, labioCima); P(2, by + 1, labioCima); P(-1, by + 1, '#3a1414'); P(0, by + 1, '#3a1414'); P(1, by + 1, '#3a1414');
  } else {
    for (let i = -3; i <= 3; i++) P(i, by, labioCima);
    for (let i = -1; i <= 1; i++) P(i, by, pele.contorno);
    for (let i = -2; i <= 2; i++) P(i, by + 1, labioBaixo);
    if (boca === 1) { P(-4, by - 1, pele.contorno, 0.8); P(4, by - 1, pele.contorno, 0.8); }
    if (boca === 2) for (let i = -2; i <= 2; i++) P(i, by + 1, labioCima);
    if (boca === 3) P(4, by - 1, pele.contorno, 0.8);
    if (e === 'triste' || e === 'emocionado') { P(-4, by + 1, pele.contorno, 0.8); P(4, by + 1, pele.contorno, 0.8); }
    if (e === 'preocupado') { P(-3, by + 1, pele.contorno, 0.5); P(3, by, pele.sombra); }
    if (e === 'envergonhado') { P(-3, by - 1, pele.contorno, 0.6); P(3, by - 1, pele.contorno, 0.6); }
  }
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
  if (a.anel) { const [ax, ay] = noCorpo(a, 300, 522); px(d, ax, ay, a.anel); px(d, ax + 1, ay, misturar(a.anel, '#ffffff', 0.5)); }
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
