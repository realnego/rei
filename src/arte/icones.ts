// Ícones das peças e dos itens no traço das referências do dono (cards de streetwear): contorno
// preto grosso, cor chapada, uma faixa de sombra e um brilho. Desenho liso, não pixelizado.
// Coordenadas de 0 a 100, desenhadas num canvas de 128×128 (nítido em tela de celular).
import { alfa, curva, dentro, elipse, faixa, misturar, rampa, type Forma, type Ponto } from './desenho/pincel';
import { logoMarca } from './desenho/pessoa';

/** `logo` = cor do símbolo da marca (só nas peças de marca); `espessura` = grossura da corrente. */
export interface Icone { forma: string; cor: string; cor2?: string; padrao?: string; logo?: string; espessura?: string }

/** Onde vai o símbolo da marca em cada forma (no espaço 0–100 do ícone) e o tamanho. */
const LUGAR_LOGO: Record<string, [number, number, number]> = {
  camiseta: [50, 46, 0.85], camisa_time: [50, 46, 0.8], regata: [50, 52, 0.8], camisa: [36, 40, 0.6],
  moletom: [50, 50, 0.85], jaqueta: [34, 40, 0.6], puffer: [36, 40, 0.65],
  calca: [36, 34, 0.6], bermuda: [36, 40, 0.65],
  tenis: [56, 66, 0.55], cano: [56, 62, 0.55], runner: [56, 66, 0.55], molinha: [56, 66, 0.55], chinelo: [44, 62, 0.5],
  bone: [34, 40, 0.6], bucket: [50, 40, 0.6], touca: [50, 52, 0.6], bandana: [50, 40, 0.55],
  bolsa: [50, 60, 0.6], pochete: [50, 60, 0.6], mochila: [50, 56, 0.7],
};

const TAM = 128, K = TAM / 100, CONTORNO = '#1f1a1d';
const cache = new Map<string, string>();

type Ctx = CanvasRenderingContext2D;
const F = (pts: Ponto[], t = 0.2): Forma => curva(pts, true, t);

/** Pinta uma forma no traço do card: base, sombra à direita, brilho à esquerda e contorno grosso. */
function tinta(x: Ctx, f: Forma, cor: string | CanvasPattern, base: string, o: { sombra?: number; luz?: number; linha?: number } = {}): void {
  const r = rampa(base, 0.9);
  x.fillStyle = cor; x.fill(f.p);
  faixa(x, f, alfa(r.sombra, typeof cor === 'string' ? 0.9 : 0.55), -(o.sombra ?? 9), -(o.sombra ?? 9) * 0.25);
  faixa(x, f, alfa(r.luz, typeof cor === 'string' ? 0.85 : 0.5), o.luz ?? 4, (o.luz ?? 4) * 0.5);
  x.lineJoin = 'round'; x.lineWidth = o.linha ?? 3.4; x.strokeStyle = CONTORNO; x.stroke(f.p);
}
const linha = (x: Ctx, pts: Ponto[], w: number, cor = CONTORNO) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = w; x.strokeStyle = cor; x.stroke(curva(pts, false).p); };

function listras(x: Ctx, a: string, b: string, alt: number, vertical = false): CanvasPattern | null {
  const c = document.createElement('canvas'); c.width = vertical ? alt * 2 : 4; c.height = vertical ? 4 : alt * 2;
  const q = c.getContext('2d')!; q.fillStyle = a; q.fillRect(0, 0, c.width, c.height); q.fillStyle = b;
  if (vertical) q.fillRect(0, 0, alt, 4); else q.fillRect(0, 0, 4, alt);
  return x.createPattern(c, 'repeat');
}

function logo(x: Ctx, marca: string | undefined, cor: string, cx: number, cy: number, s = 1): void {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  if (marca === 'ciclone' || marca === 'semway' || marca === 'mike') {
    logoMarca(x, { marca, cor }, 0, 0, 0.5);
  } else {
    x.fillStyle = cor; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.fill(); x.lineWidth = 2; x.strokeStyle = CONTORNO; x.stroke();
  }
  x.restore();
}

// ---------- as formas ----------

function camiseta(x: Ctx, i: Icone, marca?: string): void {
  const f = F([[30, 14], [42, 10], [50, 16], [58, 10], [70, 14], [92, 32], [82, 48], [72, 42], [72, 90], [28, 90], [28, 42], [18, 48], [8, 32]], 0.12);
  const pat = i.padrao === 'listras' && i.cor2 ? listras(x, i.cor, i.cor2, 6) : i.padrao === 'listras_largas' && i.cor2 ? listras(x, i.cor, i.cor2, 12) : null;
  tinta(x, f, pat ?? i.cor, i.cor);
  linha(x, [[42, 11], [50, 20], [58, 11]], 3);
  if ((i.forma === 'camisa_time' || i.padrao === 'gola') && i.cor2) { linha(x, [[42, 12], [50, 24], [58, 12]], 5, i.cor2); linha(x, [[10, 34], [18, 46]], 4, i.cor2); linha(x, [[90, 34], [82, 46]], 4, i.cor2); }
  if (i.padrao === 'logo' && i.cor2 && !i.logo) logo(x, marca, i.cor2, 50, 44, 1.6);
  if (i.padrao === 'numero' && i.cor2) numero(x, i.cor2, 50, 54);
  dentro(x, f, () => linha(x, [[34, 60], [40, 82]], 2.4, alfa('#000000', 0.25)));
}

function numero(x: Ctx, cor: string, cx: number, cy: number): void {
  x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 4; x.strokeStyle = CONTORNO; x.strokeText('23', cx, cy); x.fillStyle = cor; x.fillText('23', cx, cy);
}

function regata(x: Ctx, i: Icone): void {
  const f = F([[34, 10], [42, 10], [50, 24], [58, 10], [66, 10], [66, 30], [76, 42], [76, 90], [24, 90], [24, 42], [34, 30]], 0.12);
  tinta(x, f, i.cor, i.cor);
  if (i.cor2) { linha(x, [[42, 11], [50, 25], [58, 11]], 4, i.cor2); linha(x, [[66, 30], [76, 42]], 4, i.cor2); linha(x, [[34, 30], [24, 42]], 4, i.cor2); }
  if (i.padrao === 'numero' && i.cor2) numero(x, i.cor2, 50, 56);
}

function mangaLonga(i: Icone, gordo = 0): Forma {
  const g = gordo;
  return F([[34, 12], [50, 18], [66, 12], [84 + g, 22], [94 + g, 70], [96 + g, 86], [84, 88], [78, 52], [76, 52], [76, 92], [24, 92], [24, 52], [22, 52], [16, 88], [4 - g, 86], [6 - g, 70], [16 - g, 22]], 0.15);
}

function jaqueta(x: Ctx, i: Icone): void {
  const f = mangaLonga(i);
  const mangas = i.padrao === 'mangas' && i.cor2;
  tinta(x, f, mangas ? i.cor2! : i.cor, mangas ? i.cor2! : i.cor);
  if (mangas) tinta(x, F([[34, 12], [50, 18], [66, 12], [76, 22], [76, 92], [24, 92], [24, 22]], 0.1), i.cor, i.cor);
  dentro(x, f, () => {
    if (i.padrao === 'blocos' && i.cor2) { x.fillStyle = i.cor2; x.fillRect(0, 10, 100, 24); linha(x, [[0, 34], [100, 34]], 2.4); }
    if (i.padrao === 'couro') { linha(x, [[40, 16], [46, 40]], 3); linha(x, [[60, 16], [54, 40]], 3); }
    x.fillStyle = alfa(misturar(i.cor, '#000000', 0.5), 0.9);
    x.fillRect(24, 84, 52, 8); x.fillRect(4, 80, 13, 7); x.fillRect(83, 80, 13, 7);
  });
  linha(x, [[50, 18], [50, 92]], 2.6);
  tinta(x, F([[38, 8], [50, 14], [62, 8], [62, 16], [50, 22], [38, 16]], 0.2), i.padrao === 'blocos' && i.cor2 ? i.cor2 : i.cor, i.cor, { sombra: 3, luz: 2 });
}

function moletom(x: Ctx, i: Icone): void {
  tinta(x, F([[30, 22], [36, 4], [50, 0], [64, 4], [70, 22], [50, 28]], 0.4), i.cor, i.cor, { sombra: 5 });
  jaqueta(x, { ...i, padrao: undefined });
  tinta(x, F([[34, 56], [66, 56], [70, 78], [30, 78]], 0.2), i.cor, i.cor, { sombra: 4, luz: 2 });
  if (i.cor2) { linha(x, [[46, 22], [45, 40]], 2.4, i.cor2); linha(x, [[54, 22], [55, 40]], 2.4, i.cor2); }
}

function puffer(x: Ctx, i: Icone): void {
  const f = mangaLonga(i, 4);
  tinta(x, f, i.cor, i.cor, { sombra: 11 });
  dentro(x, f, () => { for (let y = 30; y < 92; y += 12) linha(x, [[0, y], [100, y + 2]], 2.4, alfa(CONTORNO, 0.7)); if (i.cor2) { x.fillStyle = alfa(i.cor2, 0.9); x.fillRect(24, 14, 52, 16); } });
  linha(x, [[50, 18], [50, 92]], 2.6);
  tinta(x, F([[36, 4], [50, 10], [64, 4], [64, 16], [50, 22], [36, 16]], 0.2), i.cor, i.cor, { sombra: 3, luz: 2 });
}

function camisa(x: Ctx, i: Icone): void {
  tinta(x, mangaLonga(i), i.cor, i.cor);
  linha(x, [[50, 22], [50, 92]], 2.2);
  for (let y = 32; y < 90; y += 14) { x.fillStyle = CONTORNO; x.beginPath(); x.arc(53, y, 1.6, 0, 7); x.fill(); }
  for (const g of [[[36, 10], [50, 22], [42, 28]], [[64, 10], [50, 22], [58, 28]]] as Ponto[][]) tinta(x, F(g, 0.1), i.cor, i.cor, { sombra: 3, luz: 2 });
}

function calca(x: Ctx, i: Icone, curta = false): void {
  const f = curta
    ? F([[24, 22], [76, 22], [82, 74], [56, 78], [50, 42], [44, 78], [18, 74]], 0.1)
    : F([[28, 6], [72, 6], [78, 94], [56, 94], [51, 34], [49, 34], [44, 94], [22, 94]], 0.08);
  const pat = i.padrao === 'patchwork' && i.cor2 ? (() => {
    const c = document.createElement('canvas'); c.width = 24; c.height = 24; const q = c.getContext('2d')!;
    [i.cor, i.cor2, misturar(i.cor, '#2f6b3a', 0.6), misturar(i.cor2, '#1d1d22', 0.35)].forEach((k, n) => { q.fillStyle = k; q.fillRect((n % 2) * 12, (n >> 1) * 12, 12, 12); });
    return x.createPattern(c, 'repeat');
  })() : null;
  tinta(x, f, pat ?? i.cor, i.cor);
  dentro(x, f, () => {
    x.fillStyle = alfa(misturar(i.cor, '#000000', 0.35), 0.8); x.fillRect(0, curta ? 22 : 6, 100, 7);
    linha(x, [[50, curta ? 29 : 13], [50, curta ? 40 : 32]], 2);
    if (i.padrao === 'faixa' && i.cor2) { linha(x, [[curta ? 22 : 27, curta ? 30 : 14], [curta ? 18 : 23, curta ? 74 : 94]], 4, i.cor2); linha(x, [[curta ? 78 : 73, curta ? 30 : 14], [curta ? 82 : 77, curta ? 74 : 94]], 4, i.cor2); }
    if (i.padrao === 'tribal' && i.cor2) for (const dx of [0, 30]) linha(x, [[28 + dx, 50], [36 + dx, 58], [27 + dx, 68], [36 + dx, 78], [28 + dx, 88]], 2.4, i.cor2);
    if (i.padrao === 'cargo') { x.strokeStyle = CONTORNO; x.lineWidth = 2; x.strokeRect(22, 46, 10, 14); x.strokeRect(68, 46, 10, 14); }
  });
}

function jardineira(x: Ctx, i: Icone): void {
  linha(x, [[36, 4], [38, 30]], 5, i.cor); linha(x, [[64, 4], [62, 30]], 5, i.cor);
  calca(x, i);
  tinta(x, F([[34, 2], [66, 2], [66, 26], [34, 26]], 0.05), i.cor, i.cor, { sombra: 4, luz: 2 });
  for (const cx of [37, 63]) { x.fillStyle = '#d9a93a'; x.beginPath(); x.arc(cx, 6, 2.5, 0, 7); x.fill(); }
}

function tenis(x: Ctx, i: Icone): void {
  const alto = i.forma === 'cano' || i.forma === 'coturno';
  const sup = alto
    ? F([[10, 72], [14, 22], [46, 18], [52, 40], [72, 46], [92, 56], [96, 72]], 0.25)
    : F([[8, 70], [16, 50], [40, 46], [56, 36], [70, 38], [80, 50], [94, 58], [96, 70]], 0.25);
  tinta(x, sup, i.cor, i.cor);
  dentro(x, sup, () => {
    if (i.forma === 'cano' && i.cor2) { x.fillStyle = i.cor2; x.fill(F([[8, 74], [12, 46], [36, 50], [40, 74]], 0.2).p); x.fill(F([[14, 22], [46, 18], [48, 30], [14, 34]], 0.2).p); }
    if (i.forma === 'runner' && i.cor2) linha(x, [[24, 62], [52, 52], [78, 60]], 4, i.cor2);
    if (i.forma === 'molinha' && i.cor2) for (let k = 0; k < 3; k++) linha(x, [[14, 66 - k * 6], [30, 58 - k * 6], [48, 64 - k * 6], [66, 54 - k * 6], [84, 60 - k * 6]], 2.6, i.cor2);
    if (i.forma !== 'coturno') for (let k = 0; k < 4; k++) linha(x, [[40 + k * 6, 42 + (alto ? -14 + k * 4 : k * 2)], [48 + k * 6, 46 + (alto ? -12 + k * 4 : k * 2)]], 2.4, '#f4f4f6');
  });
  const solaCor = i.forma === 'coturno' && i.cor2 ? i.cor2 : i.forma === 'molinha' ? '#1d1d22' : '#f1efe8';
  const sola = F([[6, 70], [98, 68], [98, 80], [92, 86], [10, 86], [5, 80]], 0.15);
  tinta(x, sola, solaCor, solaCor, { sombra: 4, luz: 2 });
  dentro(x, sola, () => {
    if (i.forma === 'runner' || i.forma === 'molinha') { x.fillStyle = '#bfe3f0'; x.fill(elipse(24, 78, 9, 4).p); x.lineWidth = 1.6; x.strokeStyle = CONTORNO; x.stroke(elipse(24, 78, 9, 4).p); }
    if (i.forma === 'coturno') { x.fillStyle = alfa('#000000', 0.4); for (let k = 0; k < 8; k++) x.fillRect(10 + k * 11, 82, 6, 4); }
  });
}

function chinelo(x: Ctx, i: Icone): void {
  tinta(x, F([[8, 66], [92, 62], [96, 74], [8, 78]], 0.3), '#f1efe8', '#f1efe8', { sombra: 4 });
  tinta(x, F([[10, 60], [90, 56], [94, 66], [10, 70]], 0.3), i.cor, i.cor, { sombra: 4 });
  linha(x, [[60, 58], [44, 42], [26, 60]], 5, i.cor); linha(x, [[60, 58], [44, 42], [26, 60]], 2, alfa('#ffffff', 0.4));
}

function bone(x: Ctx, i: Icone): void {
  tinta(x, F([[62, 52], [96, 56], [94, 66], [60, 62]], 0.3), misturar(i.cor, '#000000', 0.2), i.cor, { sombra: 4 });
  tinta(x, F([[14, 60], [18, 32], [44, 18], [68, 26], [76, 58]], 0.35), i.cor, i.cor);
  linha(x, [[44, 19], [46, 58]], 2);
  if (i.cor2 && !i.logo) logo(x, undefined, i.cor2, 34, 40, 1.2);
}

function bucket(x: Ctx, i: Icone): void {
  tinta(x, F([[4, 70], [20, 52], [80, 52], [96, 70], [84, 76], [16, 76]], 0.25), misturar(i.cor, '#000000', 0.15), i.cor, { sombra: 5 });
  tinta(x, F([[22, 56], [26, 26], [50, 18], [74, 26], [78, 56]], 0.35), i.cor, i.cor);
  linha(x, [[26, 50], [74, 50]], 2.2, alfa(CONTORNO, 0.7));
}

function touca(x: Ctx, i: Icone): void {
  const p = i.cor2 ? listras(x, i.cor, i.cor2, 7, true) : null;
  tinta(x, F([[20, 70], [18, 36], [36, 12], [64, 12], [82, 36], [80, 70]], 0.35), p ?? i.cor, i.cor);
  tinta(x, F([[16, 62], [84, 62], [84, 82], [16, 82]], 0.15), p ?? i.cor, i.cor, { sombra: 5 });
}

function bandana(x: Ctx, i: Icone): void {
  tinta(x, F([[8, 34], [92, 34], [50, 86]], 0.15), i.cor, i.cor);
  tinta(x, F([[82, 32], [98, 18], [96, 34]], 0.2), i.cor, i.cor, { sombra: 3 });
  tinta(x, F([[84, 36], [98, 46], [90, 50]], 0.2), i.cor, i.cor, { sombra: 3 });
  for (let k = 0; k < 6; k++) { x.fillStyle = '#f4f0e6'; x.beginPath(); x.arc(30 + k * 8, 42 + (k % 2) * 8, 2, 0, 7); x.fill(); }
}

function oculos(x: Ctx, i: Icone): void {
  const escuro = i.forma === 'oculos_escuro';
  for (const x0 of [8, 54]) {
    const lente = F([[x0, 40], [x0 + 38, 40], [x0 + 36, 64], [x0 + 2, 64]], 0.1);
    x.fillStyle = escuro ? (i.cor2 ?? '#23252d') : alfa('#cfe8f5', 0.55); x.fill(lente.p);
    if (escuro) { x.fillStyle = alfa('#ffffff', 0.35); x.fillRect(x0 + 6, 44, 10, 4); }
    else { x.fillStyle = alfa('#ffffff', 0.7); x.fillRect(x0 + 6, 44, 6, 3); }
    x.lineWidth = 4.2; x.strokeStyle = i.cor === '#1b1b20' ? CONTORNO : i.cor; x.stroke(lente.p);
    x.lineWidth = 1.4; x.strokeStyle = CONTORNO; x.stroke(lente.p);
  }
  linha(x, [[46, 46], [50, 43], [54, 46]], 3.5);
}

function corrente(x: Ctx, i: Icone): void {
  const pts: Ponto[] = [];
  for (let t = 0; t < Math.PI * 2; t += 0.32) pts.push([50 + Math.cos(t) * 34, 44 + Math.sin(t) * 30]);
  const r = rampa(i.cor, 0.9), g = ({ fina: 0.6, media: 1, grossa: 1.45, pesada: 1.9 } as Record<string, number>)[i.espessura ?? 'media'] ?? 1;
  for (const [px, py] of pts) {
    if (i.forma === 'colar') { x.fillStyle = r.base; x.beginPath(); x.arc(px, py, 4.2, 0, 7); x.fill(); x.lineWidth = 1.6; x.strokeStyle = CONTORNO; x.stroke(); }
    else { const e = elipse(px, py, 5 * Math.sqrt(g), 3.4 * Math.sqrt(g), Math.atan2(py - 44, px - 50) + Math.PI / 2); x.lineWidth = 1.8 + 2.6 * g; x.strokeStyle = CONTORNO; x.stroke(e.p); x.lineWidth = 2.6 * g; x.strokeStyle = r.base; x.stroke(e.p); }
  }
  if (i.forma === 'corrente_cruz') { tinta(x, F([[46, 72], [54, 72], [54, 98], [46, 98]], 0.02), r.base, r.base, { sombra: 2, luz: 1 }); tinta(x, F([[38, 78], [62, 78], [62, 85], [38, 85]], 0.02), r.base, r.base, { sombra: 2, luz: 1 }); }
  if (i.forma === 'colar') { tinta(x, elipse(50, 82, 9, 9), '#d9a93a', '#d9a93a', { sombra: 3 }); }
}

function relogio(x: Ctx, i: Icone): void {
  tinta(x, F([[36, 4], [64, 4], [62, 96], [38, 96]], 0.05), misturar(i.cor, '#000000', 0.15), i.cor, { sombra: 5 });
  tinta(x, F([[26, 30], [74, 30], [74, 70], [26, 70]], 0.25), i.cor, i.cor);
  x.fillStyle = i.cor === '#2f8a4f' ? '#bfe0a8' : '#f4f1e6'; x.fill(F([[33, 37], [67, 37], [67, 63], [33, 63]], 0.2).p);
  x.lineWidth = 2; x.strokeStyle = CONTORNO; x.stroke(F([[33, 37], [67, 37], [67, 63], [33, 63]], 0.2).p);
  linha(x, [[50, 50], [50, 41]], 2.4); linha(x, [[50, 50], [58, 54]], 2.4);
}

function vestido(x: Ctx, i: Icone): void {
  // alças, corpo justo e saia rodada
  const f = F([[36, 6], [42, 6], [44, 22], [56, 22], [58, 6], [64, 6], [66, 34], [62, 46], [86, 94], [14, 94], [38, 46], [34, 34]], 0.14);
  tinta(x, f, i.cor, i.cor);
  linha(x, [[38, 46], [62, 46]], 3, misturar(i.cor, '#000000', 0.35));
}

function saia(x: Ctx, i: Icone): void {
  const f = F([[30, 22], [70, 22], [88, 86], [12, 86]], 0.12);
  tinta(x, f, i.cor, i.cor);
  linha(x, [[30, 32], [70, 32]], 3, misturar(i.cor, '#000000', 0.35));
  for (const xx of [36, 50, 64]) linha(x, [[xx, 36], [xx + (xx - 50) * 0.5, 84]], 2, misturar(i.cor, '#000000', 0.25));
}

function brinco(x: Ctx, i: Icone): void {
  const r = rampa(i.cor, 0.9);
  for (const cx of [32, 68]) {
    x.lineWidth = 11; x.strokeStyle = CONTORNO; x.stroke(elipse(cx, 60, 14, 18).p);
    x.lineWidth = 6; x.strokeStyle = r.base; x.stroke(elipse(cx, 60, 14, 18).p);
    tinta(x, F([[cx - 4, 30], [cx + 4, 30], [cx + 4, 40], [cx - 4, 40]], 0.2), r.base, r.base, { sombra: 2, linha: 2.4 });
  }
}

function anel(x: Ctx, i: Icone): void {
  const r = rampa(i.cor, 0.9);
  x.lineWidth = 14; x.strokeStyle = CONTORNO; x.stroke(elipse(50, 62, 28, 22).p);
  x.lineWidth = 9; x.strokeStyle = r.base; x.stroke(elipse(50, 62, 28, 22).p);
  x.lineWidth = 3; x.strokeStyle = r.luz; x.beginPath(); x.ellipse(50, 62, 28, 22, 0, 3.6, 4.8); x.stroke();
  tinta(x, F([[34, 22], [66, 22], [68, 44], [32, 44]], 0.2), r.base, r.base, { sombra: 5 });
}

function bolsa(x: Ctx, i: Icone): void {
  const poch = i.forma === 'pochete';
  linha(x, poch ? [[4, 44], [50, 30], [96, 44]] : [[24, 50], [30, 8], [70, 8], [76, 50]], 4.5);
  linha(x, poch ? [[4, 44], [50, 30], [96, 44]] : [[24, 50], [30, 8], [70, 8], [76, 50]], 2.4, misturar(i.cor, '#000000', 0.3));
  const f = poch ? F([[16, 46], [84, 46], [90, 76], [10, 76]], 0.35) : F([[22, 44], [78, 44], [80, 92], [20, 92]], 0.15);
  tinta(x, f, i.cor, i.cor);
  if (!poch) tinta(x, F([[22, 44], [78, 44], [78, 64], [22, 64]], 0.15), misturar(i.cor, '#000000', 0.12), i.cor, { sombra: 4 });
  linha(x, poch ? [[18, 56], [82, 56]] : [[44, 70], [56, 70]], 2.4, '#d8d8de');
}

function mochila(x: Ctx, i: Icone): void {
  linha(x, [[38, 14], [50, 4], [62, 14]], 5);
  const f = F([[18, 20], [82, 20], [86, 92], [14, 92]], 0.3);
  tinta(x, f, i.cor, i.cor);
  tinta(x, F([[28, 56], [72, 56], [74, 86], [26, 86]], 0.2), misturar(i.cor, '#000000', 0.15), i.cor, { sombra: 4 });
  linha(x, [[30, 66], [70, 66]], 2.4, '#d8d8de');
}

function colete(x: Ctx, i: Icone): void {
  tinta(x, F([[24, 8], [40, 8], [50, 30], [60, 8], [76, 8], [80, 30], [84, 92], [16, 92], [20, 30]], 0.12), i.cor, i.cor);
  for (const y of [46, 64, 82]) linha(x, [[22, y], [78, y]], 2.4, alfa('#000000', 0.45));
}

function kit(x: Ctx): void {
  tinta(x, F([[10, 26], [90, 26], [90, 86], [10, 86]], 0.15), '#f1efe8', '#f1efe8');
  linha(x, [[38, 26], [40, 14], [60, 14], [62, 26]], 4);
  x.fillStyle = '#d93a3a'; x.fillRect(43, 38, 14, 38); x.fillRect(31, 50, 38, 14);
}

function granada(x: Ctx): void {
  tinta(x, elipse(48, 60, 26, 32), '#4f5d3a', '#4f5d3a');
  for (const y of [46, 60, 74]) linha(x, [[24, y], [72, y]], 2, alfa('#000000', 0.5));
  tinta(x, F([[40, 22], [58, 22], [58, 32], [40, 32]], 0.1), '#9a9ca4', '#9a9ca4', { sombra: 3 });
  linha(x, [[58, 24], [76, 16], [82, 26]], 3);
}

function caixa(x: Ctx): void {
  tinta(x, F([[10, 36], [90, 36], [90, 90], [10, 90]], 0.08), '#c9a26c', '#c9a26c');
  tinta(x, F([[10, 36], [24, 18], [76, 18], [90, 36]], 0.08), '#dcb682', '#dcb682', { sombra: 3 });
  linha(x, [[42, 36], [42, 60]], 3, '#8a6a3c'); linha(x, [[58, 36], [58, 60]], 3, '#8a6a3c');
}

const DESENHOS: Record<string, (x: Ctx, i: Icone, marca?: string) => void> = {
  camiseta, camisa_time: camiseta, regata, camisa, moletom, jaqueta, puffer, jardineira,
  calca: (x, i) => calca(x, i), bermuda: (x, i) => calca(x, i, true),
  tenis, cano: tenis, runner: tenis, molinha: tenis, coturno: tenis, chinelo,
  bone, bucket, touca, bandana, oculos, oculos_escuro: oculos,
  colar: corrente, corrente, corrente_cruz: corrente, relogio, anel, brinco, bolsa, pochete: bolsa, vestido, saia,
  mochila, colete, kit: x => kit(x), granada: x => granada(x), caixa: x => caixa(x),
};

/** A imagem (data URL, 128×128) do ícone de uma peça ou item. */
export function iconeURL(i: Icone, marca?: string): string {
  const chave = JSON.stringify(i) + '|' + (marca ?? '');
  const pronto = cache.get(chave);
  if (pronto) return pronto;
  const c = document.createElement('canvas'); c.width = TAM; c.height = TAM;
  const x = c.getContext('2d')!;
  x.setTransform(K * 0.86, 0, 0, K * 0.86, TAM * 0.07, TAM * 0.07);
  (DESENHOS[i.forma] ?? caixa)(x, i, marca);
  const lugar = LUGAR_LOGO[i.forma];
  if (i.logo && lugar && marca) {
    const [lx, ly, lk] = i.padrao === 'numero' ? [60, 34, 0.45] : lugar;
    logoMarca(x, { marca, cor: i.logo }, lx, ly, lk);
  }
  const url = c.toDataURL();
  cache.set(chave, url);
  return url;
}
