/**
 * Desenhista de cenários em pixel art (160×90), em camadas reaproveitáveis:
 * céu ou parede → fundo (prédios, casas, mar) → chão → objetos → luz do período → luzes acesas → clima → festa.
 * Um cenário serve pra muitos eventos; as seis luzes do dia saem da mesma base (camada de cor, não
 * imagem nova). Cache por chave: cada combinação é desenhada uma vez. Personagens ficam por cima, em HTML.
 * Arte procedural (placeholder de qualidade); a arte desenhada à mão que falta está em docs/arte/recursos-pendentes.md.
 * Design: prompt "Visual 2.0", partes 6, 7, 16, 21, 22 e 24.
 */
import type { Ambiente, Periodo } from './cenas-regras';

export const W = 160, H = 90;
type X = CanvasRenderingContext2D;
const cache = new Map<string, string>();
let semente = 1;
const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
const R = (x: X, a: number, b: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const P = (x: X, a: number, b: number, c: string) => R(x, a, b, 1, 1, c);

// ---------- céu e luz ----------
const CEU: Record<Periodo, string[]> = {
  amanhecer: ['#2b2a4a', '#5a4470', '#b8687a', '#f0a070', '#f8d090'], manha: ['#4a98e0', '#62aae8', '#82bdee', '#a6d2f2', '#c8e6f6'],
  tarde: ['#3a86d0', '#5aa0e0', '#7eb8e6', '#b8d2e0', '#ecdcae'], por_do_sol: ['#2c2050', '#6a2e66', '#c04a5a', '#ec7a44', '#f8b848'],
  noite: ['#070b1e', '#0c1430', '#131e40', '#1b2a52', '#243462'], madrugada: ['#03040c', '#070a18', '#0b1024', '#10172e', '#151e3a'],
};
const TINTA: Record<Periodo, [string, number]> = { amanhecer: ['#e8b0c0', 0.25], manha: ['#ffffff', 0], tarde: ['#ffd8a0', 0.15], por_do_sol: ['#f08850', 0.3], noite: ['#3848a0', 0.55], madrugada: ['#202a68', 0.68] };
const escuro = (p: Periodo) => p === 'noite' || p === 'madrugada';
function ceu(x: X, a: Ambiente, ate = 60) {
  let cs = CEU[a.periodo]; if (a.clima !== 'limpo') cs = cs.map(c => mistura(c, escuro(a.periodo) ? '#1a1e28' : '#8a929c', a.clima === 'temporal' ? 0.7 : 0.45));
  const faixa = ate / cs.length; cs.forEach((c, i) => R(x, 0, i * faixa, W, faixa + 1, c));
  if (escuro(a.periodo) && a.clima === 'limpo') for (let i = 0; i < 40; i++) P(x, rnd() * W, rnd() * ate * 0.7, rnd() < 0.3 ? '#fff8d8' : '#8a96c8');
  if (a.clima === 'limpo') { if (escuro(a.periodo)) { disco(x, 128, 12, 5, '#f4f0d8'); disco(x, 130, 11, 4, cs[0]); } else if (a.periodo === 'por_do_sol' || a.periodo === 'amanhecer') disco(x, 34, ate - 8, 9, '#ffd070'); else disco(x, 132, 12, 6, '#fff4b0'); }
  if (a.clima !== 'limpo' || rnd() < 0.6) for (let i = 0; i < (a.clima === 'limpo' ? 3 : 7); i++) nuvem(x, rnd() * W, 4 + rnd() * ate * 0.5, escuro(a.periodo) ? '#2a3048' : a.clima === 'limpo' ? '#f4f6fa' : '#9aa0ac');
}
function nuvem(x: X, a: number, b: number, c: string) { R(x, a, b + 2, 22, 4, c); R(x, a + 4, b, 10, 3, c); R(x, a + 12, b - 1, 7, 4, c); R(x, a + 2, b + 5, 18, 1, mistura(c, '#000', 0.12)); }
function disco(x: X, cx: number, cy: number, r: number, c: string) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) P(x, cx + i, cy + j, c); }
export function mistura(a: string, b: string, t: number): string { const h = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const p = h(a), q = h(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
/** A luz do período por cima de tudo (multiplica), e o frio da cadeia. */
function luz(x: X, a: Ambiente, interior: boolean) {
  const [c, f] = TINTA[a.periodo]; const forca = interior ? f * 0.45 : f;
  if (forca > 0) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = Math.min(1, forca * 1.4); R(x, 0, 0, W, H, c); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  if (a.clima === 'chuva' || a.clima === 'temporal') { x.globalAlpha = interior ? 0.08 : 0.18; R(x, 0, 0, W, H, '#5a6a80'); x.globalAlpha = 1; }
  if (a.frio) { x.globalCompositeOperation = 'color'; x.globalAlpha = 0.28; R(x, 0, 0, W, H, '#7a8a9a'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
}
/** Luzes acesas (desenhadas depois da luz do período, pra brilharem à noite). */
const acesas: [number, number, number, string][] = [];
const acende = (a: number, b: number, r: number, c = '#ffd870') => acesas.push([a, b, r, c]);
function brilhar(x: X, a: Ambiente) {
  const noite = escuro(a.periodo) || a.periodo === 'por_do_sol';
  for (const [cx, cy, r, c] of acesas) { if (!noite && r > 1) continue; P(x, cx, cy, c); if (noite && r > 1) { x.globalAlpha = 0.18; disco(x, cx, cy, r, c); x.globalAlpha = 0.1; disco(x, cx, cy, r + 3, c); x.globalAlpha = 1; } }
  acesas.length = 0;
}

// ---------- fundos de cidade ----------
const CORES_CASA = ['#e8b860', '#d86a5a', '#6ab0a0', '#8a9ad8', '#f0d8a8', '#e890a0', '#7ac878', '#f4f0e0'];
function casas(x: X, base: number, a: Ambiente) { let px = -4; while (px < W) { const w = 16 + Math.floor(rnd() * 12), h = 16 + Math.floor(rnd() * 14), c = CORES_CASA[Math.floor(rnd() * CORES_CASA.length)]; R(x, px, base - h, w, h, c); R(x, px, base - h, w, 2, mistura(c, '#000', 0.25)); for (let i = 3; i < w - 3; i += 6) janela(x, px + i, base - h + 5, escuro(a.periodo)); R(x, px + w / 2 - 2, base - 7, 4, 7, '#5a3a20'); px += w; } }
function janela(x: X, a: number, b: number, noite: boolean) { const acesa = noite && rnd() < 0.55; R(x, a, b, 4, 4, acesa ? '#ffd870' : '#2a3a52'); R(x, a, b + 2, 4, 1, acesa ? '#e0a840' : '#3a4a62'); if (acesa) acende(a + 2, b + 2, 0, '#ffe890'); }
function predios(x: X, base: number, a: Ambiente, alto = 1) { let px = -2; while (px < W) { const w = 12 + Math.floor(rnd() * 12), h = Math.floor((22 + rnd() * 30) * alto), c = mistura('#8a96a8', '#4a5468', rnd()); R(x, px, base - h, w, h, c); R(x, px + w - 2, base - h, 2, h, mistura(c, '#000', 0.2)); for (let j = base - h + 3; j < base - 3; j += 4) for (let i = px + 2; i < px + w - 3; i += 3) { const ac = escuro(a.periodo) && rnd() < 0.45; P(x, i, j, ac ? '#ffe08a' : '#2c3850'); P(x, i + 1, j, ac ? '#f0c860' : '#34405a'); } px += w + 1; } }
function sobrados(x: X, base: number, a: Ambiente) { let px = 0; while (px < W) { const w = 18 + Math.floor(rnd() * 6), h = 34 + Math.floor(rnd() * 8), c = CORES_CASA[Math.floor(rnd() * CORES_CASA.length)]; R(x, px, base - h, w, h, c); R(x, px - 1, base - h - 2, w + 2, 3, '#f4f0e0'); for (const fl of [base - h + 6, base - h + 20]) for (let i = px + 3; i < px + w - 4; i += 6) { R(x, i, fl, 4, 7, escuro(a.periodo) && rnd() < 0.5 ? '#ffd070' : '#3a2a20'); R(x, i - 1, fl + 7, 6, 1, '#f4f0e0'); } px += w + 1; } }
function igrejaTorres(x: X, a: number, base: number) { R(x, a, base - 40, 26, 40, '#f0e8d0'); R(x, a + 2, base - 54, 7, 14, '#f0e8d0'); R(x, a + 17, base - 54, 7, 14, '#f0e8d0'); R(x, a + 3, base - 58, 5, 4, '#7a9ab0'); R(x, a + 18, base - 58, 5, 4, '#7a9ab0'); R(x, a + 10, base - 14, 6, 14, '#6a4a2a'); disco(x, a + 13, base - 28, 3, '#5a8ab0'); }
function coqueiro(x: X, a: number, base: number) { for (let j = 0; j < 30; j++) P(x, a + Math.round(Math.sin(j / 9) * 2), base - j, '#8a6a3a'); const t = base - 30; for (const [dx, dy] of [[-8, 2], [8, 2], [-6, -2], [6, -2], [0, -4]]) { for (let k = 0; k <= 8; k++) P(x, a + Math.round(dx * k / 8), t + Math.round(dy * k / 8 + (k * k) / 20), '#2a8a3a'); } disco(x, a, t + 1, 1, '#6a4a20'); }
function arvore(x: X, a: number, base: number, c = '#2e8a3e') { R(x, a - 1, base - 12, 3, 12, '#6a4a2a'); disco(x, a, base - 18, 8, c); disco(x, a - 5, base - 14, 5, mistura(c, '#000', 0.2)); disco(x, a + 5, base - 15, 5, mistura(c, '#fff', 0.1)); }
function poste(x: X, a: number, base: number) { R(x, a, base - 30, 1, 30, '#3a3a40'); R(x, a, base - 30, 6, 1, '#3a3a40'); R(x, a + 4, base - 29, 3, 2, '#f8e8a0'); acende(a + 5, base - 27, 7, '#ffd870'); }
function carro(x: X, a: number, base: number, c = '#c83a3a') { R(x, a + 4, base - 9, 14, 4, mistura(c, '#000', 0.1)); R(x, a + 6, base - 8, 10, 2, '#8ab8d8'); R(x, a, base - 6, 22, 5, c); P(x, a, base - 5, '#ffd870'); P(x, a + 21, base - 5, '#ff4a4a'); disco(x, a + 5, base - 1, 2, '#1a1a1e'); disco(x, a + 17, base - 1, 2, '#1a1a1e'); }
function onibus(x: X, a: number, base: number) { R(x, a, base - 16, 44, 14, '#e8b030'); R(x, a, base - 8, 44, 2, '#d04a2a'); for (let i = a + 3; i < a + 40; i += 6) R(x, i, base - 14, 5, 4, '#7ab0d0'); R(x, a + 38, base - 14, 5, 9, '#5a7a90'); disco(x, a + 8, base - 1, 3, '#1a1a1e'); disco(x, a + 35, base - 1, 3, '#1a1a1e'); }
function rua(x: X, topo: number) { R(x, 0, topo, W, 4, '#b8b0a0'); R(x, 0, topo + 4, W, H - topo - 4, '#3a3c44'); for (let i = 4; i < W; i += 16) R(x, i, topo + 4 + (H - topo - 4) / 2, 8, 1, '#e8d880'); R(x, 0, topo + 3, W, 1, '#8a8478'); }
function mar(x: X, topo: number, fundo = H) { for (let j = topo; j < fundo; j++) R(x, 0, j, W, 1, mistura('#1a6aa8', '#0a3a6a', (j - topo) / Math.max(1, fundo - topo))); for (let i = 0; i < 26; i++) R(x, rnd() * W, topo + rnd() * (fundo - topo), 3 + rnd() * 4, 1, '#8ac8f0'); }
function bandeirinhas(x: X, y: number) { const cs = ['#e84a4a', '#4a9ae8', '#f0c830', '#3ac86a', '#e87ad0']; for (let i = 0; i < W; i += 6) { const yy = y + Math.round(Math.sin(i / 16) * 2); P(x, i, yy, '#5a4a3a'); R(x, i + 1, yy + 1, 3, 2, cs[(i / 6) % cs.length]); P(x, i + 2, yy + 3, cs[(i / 6) % cs.length]); } }
function confetes(x: X) { const cs = ['#e84a4a', '#4a9ae8', '#f0c830', '#3ac86a', '#e87ad0', '#ffffff']; for (let i = 0; i < 70; i++) P(x, rnd() * W, rnd() * H, cs[i % cs.length]); }
function luzesNatal(x: X, y: number) { const cs = ['#ff5050', '#50ff70', '#ffd040', '#50a0ff']; for (let i = 2; i < W; i += 5) { const yy = y + Math.round(Math.sin(i / 10) * 1.5); P(x, i, yy, cs[(i / 5 | 0) % 4]); acende(i, yy, 2, cs[(i / 5 | 0) % 4]); } }
function fogos(x: X) { for (const [cx, cy, c] of [[40, 14, '#ffd040'], [110, 10, '#ff60a0'], [76, 20, '#60d0ff']] as [number, number, string][]) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; for (let r = 2; r < 7; r += 2) P(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, c); } }

// ---------- interiores ----------
function parede(x: X, c: string, chao: number, tex: 'liso' | 'tijolo' | 'descasca' | 'azulejo' = 'liso') {
  R(x, 0, 0, W, chao, c); R(x, 0, chao - 3, W, 3, mistura(c, '#000', 0.2));
  if (tex === 'tijolo') for (let j = 0; j < chao - 3; j += 5) for (let i = (j / 5) % 2 ? 0 : 5; i < W; i += 10) R(x, i, j, 1, 5, mistura(c, '#000', 0.12));
  if (tex === 'descasca') for (let k = 0; k < 18; k++) R(x, rnd() * W, rnd() * (chao - 10), 3 + rnd() * 8, 2 + rnd() * 4, mistura(c, '#000', 0.15 + rnd() * 0.1));
  if (tex === 'azulejo') for (let j = 30; j < chao - 3; j += 5) for (let i = 0; i < W; i += 5) P(x, i, j, mistura(c, '#000', 0.15));
}
function piso(x: X, chao: number, c: string, tipo: 'cimento' | 'taco' | 'piso' | 'porcelanato' = 'piso') {
  for (let j = chao; j < H; j++) R(x, 0, j, W, 1, mistura(c, '#000', (j - chao) / (H - chao) * 0.25));
  if (tipo === 'taco') for (let j = chao + 2; j < H; j += 4) for (let i = (j % 8) * 2; i < W; i += 14) R(x, i, j, 10, 1, mistura(c, '#000', 0.2));
  if (tipo === 'piso') for (let j = chao; j < H; j += 6) R(x, 0, j, W, 1, mistura(c, '#000', 0.12));
  if (tipo === 'piso') for (let i = 0; i < W; i += 12) R(x, i, chao, 1, H - chao, mistura(c, '#000', 0.1));
  if (tipo === 'porcelanato') { for (let j = chao; j < H; j += 10) R(x, 0, j, W, 1, mistura(c, '#fff', 0.2)); for (let i = 0; i < W; i += 20) R(x, i, chao, 1, H - chao, mistura(c, '#fff', 0.15)); }
}
/** Janela com o céu do período lá fora (e chuva no vidro). */
function janelaInt(x: X, a: number, b: number, w: number, h: number, amb: Ambiente) {
  const cs = CEU[amb.periodo]; R(x, a - 2, b - 2, w + 4, h + 4, '#e8e0d0'); for (let j = 0; j < h; j++) R(x, a, b + j, w, 1, cs[Math.min(4, Math.floor(j / h * 5))]);
  if (escuro(amb.periodo)) for (let i = 0; i < 5; i++) P(x, a + rnd() * w, b + rnd() * h * 0.6, '#fff8d0'); else R(x, a + 2, b + h - 6, w - 4, 6, '#8a96a8');
  if (amb.clima !== 'limpo') { x.globalAlpha = 0.4; R(x, a, b, w, h, '#8a92a0'); x.globalAlpha = 1; }
  R(x, a + w / 2, b, 1, h, '#e8e0d0'); R(x, a, b + h / 2, w, 1, '#e8e0d0');
}
const cama = (x: X, a: number, chao: number, c = '#4a6ab0') => { R(x, a, chao - 12, 4, 14, '#6a4a2a'); R(x, a + 4, chao - 6, 36, 7, c); R(x, a + 4, chao - 8, 10, 3, '#f0ece0'); R(x, a + 40, chao - 8, 3, 10, '#6a4a2a'); R(x, a + 14, chao - 7, 26, 2, mistura(c, '#fff', 0.2)); };
const sofa = (x: X, a: number, chao: number, c = '#8a3a3a', w = 36) => { R(x, a, chao - 14, w, 7, mistura(c, '#000', 0.15)); R(x, a, chao - 8, w, 6, c); R(x, a - 3, chao - 11, 4, 9, mistura(c, '#000', 0.25)); R(x, a + w - 1, chao - 11, 4, 9, mistura(c, '#000', 0.25)); R(x, a + 2, chao - 2, 2, 2, '#2a1a10'); R(x, a + w - 4, chao - 2, 2, 2, '#2a1a10'); };
const tv = (x: X, a: number, b: number, w = 18, ligada = true) => { R(x, a, b, w, w * 0.6, '#1a1a20'); R(x, a + 1, b + 1, w - 2, w * 0.6 - 2, ligada ? '#3a7ab0' : '#22242c'); if (ligada) { R(x, a + 3, b + 3, w / 3, 2, '#e8e8f0'); acende(a + w / 2, b + w * 0.3, 4, '#8ac0ff'); } };
const rack = (x: X, a: number, chao: number) => R(x, a, chao - 6, 24, 6, '#6a4a2a');
const ventiladorTeto = (x: X, a: number) => { R(x, a, 0, 1, 6, '#5a5a60'); R(x, a - 9, 6, 19, 1, '#7a7a80'); R(x, a - 1, 6, 3, 2, '#5a5a60'); };
const ventiladorPe = (x: X, a: number, chao: number) => { R(x, a + 3, chao - 18, 1, 18, '#3a3a40'); disco(x, a + 3, chao - 22, 5, '#d8d8dc'); disco(x, a + 3, chao - 22, 2, '#3a7ab0'); R(x, a, chao - 1, 7, 1, '#3a3a40'); };
const geladeira = (x: X, a: number, chao: number) => { R(x, a, chao - 34, 14, 34, '#e8ecf0'); R(x, a, chao - 22, 14, 1, '#a8b0b8'); R(x, a + 11, chao - 30, 1, 5, '#8a9098'); R(x, a + 11, chao - 18, 1, 6, '#8a9098'); };
const fogao = (x: X, a: number, chao: number) => { R(x, a, chao - 16, 16, 16, '#d8d8dc'); R(x, a, chao - 16, 16, 2, '#3a3a40'); R(x, a + 2, chao - 12, 12, 8, '#2a2a30'); };
const pia = (x: X, a: number, chao: number, w = 30) => { R(x, a, chao - 14, w, 3, '#a8b0b8'); R(x, a, chao - 11, w, 11, '#6a4a2a'); R(x, a + 4, chao - 20, 1, 6, '#8a9098'); };
const mesa = (x: X, a: number, chao: number, w = 24, c = '#7a5432') => { R(x, a, chao - 12, w, 3, c); R(x, a + 1, chao - 9, 2, 9, mistura(c, '#000', 0.2)); R(x, a + w - 3, chao - 9, 2, 9, mistura(c, '#000', 0.2)); };
const cadeiraPlastico = (x: X, a: number, chao: number, c = '#d83a3a') => { R(x, a, chao - 12, 8, 6, c); R(x, a, chao - 7, 8, 2, c); R(x, a, chao - 5, 1, 5, c); R(x, a + 7, chao - 5, 1, 5, c); };
const quadro = (x: X, a: number, b: number, w = 14, h = 10, c = '#3a8a6a') => { R(x, a, b, w, h, '#6a4a2a'); R(x, a + 1, b + 1, w - 2, h - 2, c); };
const planta = (x: X, a: number, chao: number) => { R(x, a, chao - 6, 7, 6, '#b8603a'); disco(x, a + 3, chao - 11, 5, '#3a9a4a'); };
const estante = (x: X, a: number, chao: number, h = 30) => { R(x, a, chao - h, 22, h, '#6a4a2a'); for (let j = chao - h + 6; j < chao; j += 8) { R(x, a + 1, j, 20, 1, '#4a3018'); for (let i = a + 2; i < a + 20; i += 3) R(x, i, j - 5, 2, 5, ['#c84a3a', '#3a7ab0', '#e8b030', '#3a9a5a'][(i + j) % 4]); } };
const balcao = (x: X, a: number, chao: number, w = 60, c = '#7a5432') => { R(x, a, chao - 16, w, 16, c); R(x, a - 1, chao - 18, w + 2, 3, mistura(c, '#fff', 0.2)); };
const garrafas = (x: X, a: number, b: number, w = 50) => { R(x, a, b + 8, w, 1, '#6a4a2a'); for (let i = a + 1; i < a + w; i += 3) R(x, i, b + 2 + (i % 2), 2, 6 - (i % 2), ['#3a8a4a', '#8a4a2a', '#c8c8a8', '#4a6ab0'][i % 4]); };
const grade = (x: X, a: number, b: number, w: number, h: number) => { for (let i = a; i < a + w; i += 5) R(x, i, b, 2, h, '#3a3e44'); R(x, a, b, w, 2, '#3a3e44'); R(x, a, b + h - 2, w, 2, '#3a3e44'); R(x, a, b + h / 2, w, 1, '#3a3e44'); };
const beliche = (x: X, a: number, chao: number) => { R(x, a, chao - 36, 2, 36, '#5a6068'); R(x, a + 34, chao - 36, 2, 36, '#5a6068'); for (const y of [chao - 30, chao - 12]) { R(x, a + 2, y, 32, 3, '#5a6068'); R(x, a + 2, y - 3, 32, 3, '#c8c0a8'); } };
const carteiras = (x: X, chao: number, n = 4) => { for (let k = 0; k < n; k++) { const a = 20 + k * 32; R(x, a, chao - 10, 16, 2, '#c89860'); R(x, a + 2, chao - 8, 1, 8, '#5a5a60'); R(x, a + 13, chao - 8, 1, 8, '#5a5a60'); } };
const espelho = (x: X, a: number, b: number, w = 26, h = 22) => { R(x, a, b, w, h, '#c8c8d0'); R(x, a + 1, b + 1, w - 2, h - 2, '#9ab8c8'); P(x, a + 4, b + 3, '#ffffff'); R(x, a + 5, b + 4, 1, 4, '#d8e8f0'); };
const vitral = (x: X, a: number, b: number) => { R(x, a, b, 16, 26, '#3a3a40'); const cs = ['#d83a3a', '#3a7ad8', '#e8c030', '#3ac86a']; for (let j = 0; j < 24; j += 4) for (let i = 0; i < 14; i += 4) R(x, a + 1 + i, b + 1 + j, 3, 3, cs[(i + j) % 4]); acende(a + 8, b + 13, 6, '#ffe8a0'); };
const lustre = (x: X, a: number) => { R(x, a, 0, 1, 5, '#c8a040'); R(x, a - 6, 5, 13, 2, '#e8c860'); for (let i = -6; i <= 6; i += 3) acende(a + i, 8, 3, '#fff0b0'); };
const caixaSom = (x: X, a: number, chao: number, h = 3) => { for (let k = 0; k < h; k++) { const y = chao - 12 - k * 12; R(x, a, y, 14, 12, '#1a1a20'); disco(x, a + 7, y + 6, 4, '#3a3a44'); disco(x, a + 7, y + 6, 1, '#8a8a94'); acende(a + 7, y + 6, 3, ['#ff3a8a', '#3ac8ff', '#c8ff3a'][k % 3]); } };
const halteres = (x: X, a: number, chao: number) => { R(x, a, chao - 4, 30, 2, '#5a5a60'); for (let i = 0; i < 4; i++) { R(x, a + 2 + i * 7, chao - 8, 4, 4, '#2a2a30'); } R(x, a + 34, chao - 22, 22, 3, '#3a3a40'); R(x, a + 36, chao - 19, 2, 19, '#3a3a40'); R(x, a + 52, chao - 19, 2, 19, '#3a3a40'); };
const maca = (x: X, a: number, chao: number) => { R(x, a, chao - 12, 34, 4, '#e8ecf0'); R(x, a + 2, chao - 8, 1, 8, '#8a9098'); R(x, a + 31, chao - 8, 1, 8, '#8a9098'); R(x, a, chao - 14, 8, 2, '#f8f8f8'); };
const monitorPc = (x: X, a: number, b: number) => { R(x, a, b, 12, 8, '#2a2a30'); R(x, a + 1, b + 1, 10, 6, '#4a8ac8'); R(x, a + 5, b + 8, 2, 3, '#2a2a30'); acende(a + 6, b + 4, 2, '#8ac0ff'); };
const prateleira = (x: X, a: number, chao: number, w = 30) => { R(x, a, chao - 32, w, 32, '#c8c0b0'); for (let j = chao - 28; j < chao; j += 8) { R(x, a, j + 6, w, 1, '#8a8478'); for (let i = a + 1; i < a + w - 2; i += 4) R(x, i, j + 1, 3, 5, ['#d83a3a', '#e8b030', '#3a8ad8', '#3ab85a', '#e87ad0'][(i + j) % 5]); } };
const pneu = (x: X, a: number, chao: number) => { disco(x, a, chao - 5, 5, '#1a1a1e'); disco(x, a, chao - 5, 2, '#5a5a60'); };

/** O desenho de cada cenário: devolve se é interior (pra luz) e a linha do chão (pra pôr o personagem). */
const DESENHO: Record<string, (x: X, a: Ambiente) => { int: boolean; chao: number }> = {
  rua: (x, a) => { ceu(x, a); casas(x, 62, a); arvore(x, 20, 62); poste(x, 120, 62); rua(x, 62); carro(x, 96, 82, '#3a6ac8'); return { int: false, chao: 66 }; },
  beco: (x, a) => { ceu(x, a, 40); R(x, 0, 0, 44, 70, '#7a6a5a'); R(x, 116, 0, 44, 70, '#6a5a4a'); for (let k = 0; k < 8; k++) R(x, 4 + rnd() * 30, 10 + rnd() * 50, 8, 5, ['#c83a6a', '#3ac8a0', '#e8c030'][k % 3]); R(x, 44, 40, 72, 30, '#8a7a6a'); R(x, 0, 70, W, 20, '#4a4440'); R(x, 120, 58, 12, 12, '#3a5a3a'); poste(x, 60, 70); return { int: false, chao: 76 }; },
  praca: (x, a) => { ceu(x, a); casas(x, 54, a); R(x, 0, 54, W, 36, '#5aa04a'); R(x, 0, 66, W, 8, '#c8b898'); arvore(x, 30, 62, '#2a7a3a'); arvore(x, 130, 60); R(x, 70, 60, 22, 2, '#7a5432'); R(x, 71, 62, 1, 4, '#3a3a40'); R(x, 90, 62, 1, 4, '#3a3a40'); poste(x, 104, 62); return { int: false, chao: 72 }; },
  feira: (x, a) => { ceu(x, a); casas(x, 56, a); R(x, 0, 56, W, 34, '#8a8478'); for (let k = 0; k < 4; k++) { const b = 6 + k * 40, c = ['#e84a3a', '#3a8ae8', '#e8b030', '#3ab86a'][k]; R(x, b, 46, 32, 4, c); for (let i = b; i < b + 32; i += 4) R(x, i, 46, 2, 4, '#ffffff'); R(x, b + 1, 50, 1, 14, '#5a4a3a'); R(x, b + 30, 50, 1, 14, '#5a4a3a'); R(x, b, 58, 32, 6, '#7a5432'); for (let i = b + 2; i < b + 30; i += 3) disco(x, i, 57, 1, ['#f0c020', '#e84a2a', '#3ac83a', '#f08a2a'][i % 4]); } return { int: false, chao: 74 }; },
  avenida: (x, a) => { ceu(x, a); predios(x, 58, a, 1.2); rua(x, 58); onibus(x, 20, 80); carro(x, 100, 86, '#e8e8f0'); poste(x, 70, 58); poste(x, 140, 58); return { int: false, chao: 64 }; },
  comercio: (x, a) => { ceu(x, a, 30); let px = 0; let k = 0; while (px < W) { const w = 30, c = CORES_CASA[k++ % CORES_CASA.length]; R(x, px, 18, w, 46, c); R(x, px + 2, 30, w - 4, 4, ['#e83a3a', '#3a6ae8', '#30b860', '#e8a030'][k % 4]); for (let i = px + 2; i < px + w - 2; i += 3) P(x, i, 30, '#fff'); R(x, px + 4, 38, w - 8, 18, escuro(a.periodo) ? '#ffd880' : '#4a5a6a'); acende(px + w / 2, 46, 6, '#ffd880'); R(x, px + 4, 22, w - 8, 5, '#f4f0e0'); px += w + 2; } rua(x, 64); return { int: false, chao: 68 }; },
  terminal: (x, a) => { ceu(x, a); predios(x, 50, a); R(x, 0, 50, W, 40, '#9a948a'); R(x, 10, 34, 140, 4, '#3a5a8a'); for (let i = 14; i < 150; i += 34) R(x, i, 38, 2, 22, '#5a5a60'); onibus(x, 60, 76); onibus(x, -20, 76); return { int: false, chao: 64 }; },
  estacao: (x, a) => { ceu(x, a, 40); R(x, 0, 30, W, 6, '#5a6a7a'); R(x, 0, 36, W, 34, '#c8c0b0'); R(x, 0, 52, W, 10, '#e8e0c8'); R(x, 0, 62, W, 3, '#f0d020'); R(x, 0, 66, W, 24, '#4a4a50'); for (let i = 0; i < W; i += 8) R(x, i, 76, 6, 1, '#8a8a90'); R(x, 20, 40, 120, 14, '#d0d8e0'); for (let i = 24; i < 136; i += 10) R(x, i, 43, 7, 6, '#4a6a8a'); R(x, 20, 50, 120, 2, '#c83a3a'); return { int: false, chao: 62 }; },
  ponte: (x, a) => { ceu(x, a, 44); predios(x, 44, a, 0.8); mar(x, 44); for (let i = 0; i < W; i += 40) { for (let k = 0; k < 20; k++) P(x, i + k * 2, 50 - Math.round(Math.sin(k / 19 * Math.PI) * 10), '#d8d0c0'); } R(x, 0, 50, W, 4, '#c8c0b0'); R(x, 0, 49, W, 1, '#8a8478'); for (let i = 4; i < W; i += 8) R(x, i, 46, 1, 4, '#8a8478'); poste(x, 30, 50); poste(x, 110, 50); return { int: false, chao: 54 }; },
  orla: (x, a) => { ceu(x, a, 40); predios(x, 40, a, 1.4); mar(x, 40, 56); R(x, 0, 56, W, 6, '#e8d8a8'); R(x, 0, 62, W, 10, '#d8c8b0'); for (let i = 0; i < W; i += 6) R(x, i, 66, 3, 3, i % 12 ? '#1a1a1e' : '#f0ece0'); coqueiro(x, 24, 64); coqueiro(x, 132, 64); rua(x, 72); return { int: false, chao: 70 }; },
  recife_antigo: (x, a) => { ceu(x, a, 30); sobrados(x, 64, a); igrejaTorres(x, 124, 64); R(x, 0, 64, W, 26, '#8a7a6a'); for (let j = 66; j < H; j += 3) for (let i = (j % 6); i < W; i += 6) R(x, i, j, 4, 2, '#9a8a78'); poste(x, 52, 66); return { int: false, chao: 72 }; },
  capibaribe: (x, a) => { ceu(x, a, 34); predios(x, 34, a); mar(x, 34, 70); R(x, 0, 62, 30, 8, '#2a6a3a'); for (let i = 0; i < 30; i += 3) R(x, i, 58 + (i % 2), 2, 4, '#3a8a4a'); R(x, 90, 54, 20, 3, '#c8a060'); R(x, 96, 49, 1, 5, '#5a4a3a'); R(x, 0, 70, W, 20, '#c8c0b0'); return { int: false, chao: 76 }; },
  praia: (x, a) => { ceu(x, a, 34); mar(x, 34, 56); R(x, 0, 52, W, 4, '#f0f4f8'); R(x, 0, 56, W, 34, '#ecd8a0'); for (let k = 0; k < 3; k++) { const b = 20 + k * 50, c = ['#e84a3a', '#3a8ae8', '#e8c030'][k]; for (let i = -10; i <= 10; i++) P(x, b + i, 50 - Math.round(Math.sqrt(100 - i * i) * 0.5), c); R(x, b - 10, 50, 21, 2, c); R(x, b, 50, 1, 16, '#8a7a5a'); } coqueiro(x, 145, 70); return { int: false, chao: 76 }; },
  parque: (x, a) => { ceu(x, a); R(x, 0, 50, W, 40, '#5ab04a'); for (let k = 0; k < 6; k++) arvore(x, 10 + k * 30, 54 + (k % 2) * 3, k % 2 ? '#2a8a3a' : '#3a9a4a'); R(x, 60, 64, 50, 8, '#5aa0d8'); R(x, 0, 74, W, 6, '#c8b898'); return { int: false, chao: 78 }; },
  paredao: (x, a) => { ceu(x, { ...a, periodo: escuro(a.periodo) ? a.periodo : 'noite' }); casas(x, 60, { ...a, periodo: 'noite' }); R(x, 0, 60, W, 30, '#4a4440'); caixaSom(x, 8, 76); caixaSom(x, 22, 76); caixaSom(x, 124, 76); caixaSom(x, 138, 76); for (let i = 40; i < 120; i += 4) R(x, i, 66 + (i % 3), 2, 6, '#1a1418'); return { int: false, chao: 76 }; },
  obra: (x, a) => { ceu(x, a); R(x, 30, 10, 90, 52, '#a89880'); for (let j = 14; j < 60; j += 12) for (let i = 30; i < 120; i += 18) R(x, i, j, 1, 12, '#5a5a60'); for (let j = 14; j < 60; j += 12) R(x, 26, j, 100, 1, '#e8a030'); R(x, 0, 62, W, 28, '#9a7a5a'); for (let k = 0; k < 6; k++) R(x, 130 + (k % 3) * 6, 70 - Math.floor(k / 3) * 3, 5, 3, '#c85a3a'); disco(x, 20, 70, 6, '#e8a030'); return { int: false, chao: 76 }; },
  patio: (x, a) => { ceu(x, a, 30); R(x, 0, 18, W, 50, '#9a9a92'); for (let i = 0; i < W; i += 3) P(x, i, 16 + (i % 2), '#5a5a60'); R(x, 0, 68, W, 22, '#a8a49a'); R(x, 0, 48, W, 1, '#8a8a82'); R(x, 120, 44, 2, 24, '#e8e8e8'); R(x, 140, 44, 2, 24, '#e8e8e8'); R(x, 120, 44, 22, 2, '#e8e8e8'); R(x, 10, 26, 8, 8, '#3a3e44'); return { int: false, chao: 76 }; },
  quintal: (x, a) => { ceu(x, a, 40); R(x, 0, 36, W, 30, '#d8c8b0'); for (let j = 36; j < 66; j += 5) R(x, 0, j, W, 1, '#c8b8a0'); R(x, 0, 66, W, 24, '#9a9488'); R(x, 20, 30, 120, 1, '#5a5a60'); for (const [i, c] of [[30, '#e84a3a'], [50, '#3a8ae8'], [74, '#f0f0e8'], [100, '#e8c030']] as [number, string][]) R(x, i, 31, 10, 12, c); planta(x, 130, 66); planta(x, 140, 66); return { int: false, chao: 76 }; },
  varanda: (x, a) => { ceu(x, a, 50); casas(x, 60, a); R(x, 0, 60, W, 30, '#c8b8a0'); grade(x, 0, 52, W, 18); planta(x, 10, 72); R(x, 120, 58, 18, 10, '#7a5432'); return { int: false, chao: 78 }; },
  quarto: (x, a) => { parede(x, '#e0b8b0', 62, 'descasca'); piso(x, 62, '#9a9490', 'cimento'); janelaInt(x, 100, 12, 26, 22, a); cama(x, 10, 70); ventiladorPe(x, 130, 66); quadro(x, 60, 20, 12, 9, '#e8a030'); return { int: true, chao: 76 }; },
  casa_popular: (x, a) => { parede(x, '#e8d090', 60); piso(x, 60, '#c89870', 'piso'); janelaInt(x, 12, 12, 24, 20, a); sofa(x, 50, 74, '#3a6a9a'); rack(x, 108, 66); tv(x, 110, 46, 18); ventiladorTeto(x, 80); quadro(x, 52, 22, 16, 10); return { int: true, chao: 78 }; },
  sala: (x, a) => { parede(x, '#d8d0b0', 60); piso(x, 60, '#a88060', 'taco'); janelaInt(x, 14, 12, 26, 20, a); sofa(x, 54, 76, '#8a3a3a', 40); rack(x, 112, 68); tv(x, 114, 48, 20); ventiladorTeto(x, 80); estante(x, 132, 68, 24); quadro(x, 60, 20); return { int: true, chao: 80 }; },
  cozinha: (x, a) => { parede(x, '#e8e4d8', 58, 'azulejo'); piso(x, 58, '#b8b0a0', 'piso'); janelaInt(x, 60, 10, 24, 18, a); geladeira(x, 10, 70); fogao(x, 30, 70); pia(x, 50, 70, 40); mesa(x, 108, 78, 34); cadeiraPlastico(x, 112, 80, '#3a6ac8'); return { int: true, chao: 80 }; },
  apto: (x, a) => { parede(x, '#e8e8e0', 58); piso(x, 58, '#b89070', 'taco'); janelaInt(x, 20, 8, 40, 26, a); sofa(x, 68, 74, '#5a6a7a', 38); tv(x, 118, 42, 24); rack(x, 116, 64); planta(x, 8, 72); return { int: true, chao: 78 }; },
  confortavel: (x, a) => { parede(x, '#e0d8c8', 58); piso(x, 58, '#c8a880', 'taco'); janelaInt(x, 16, 8, 40, 26, a); sofa(x, 62, 76, '#3a5a4a', 46); tv(x, 120, 40, 26); rack(x, 116, 64); estante(x, 132, 64, 22); planta(x, 6, 74); quadro(x, 66, 18, 20, 12, '#c86a3a'); return { int: true, chao: 80 }; },
  alto_padrao: (x, a) => { parede(x, '#f0ece4', 56); piso(x, 56, '#d8d0c8', 'porcelanato'); janelaInt(x, 8, 6, 70, 34, a); sofa(x, 84, 76, '#2a2a30', 52); tv(x, 126, 34, 28); planta(x, 146, 72); lustre(x, 70); return { int: true, chao: 80 }; },
  mansao: (x, a) => { parede(x, '#f4ecd8', 56); piso(x, 56, '#e8e0d0', 'porcelanato'); janelaInt(x, 8, 6, 44, 34, a); janelaInt(x, 112, 6, 40, 34, a); sofa(x, 54, 78, '#6a2a3a', 54); lustre(x, 80); quadro(x, 66, 12, 26, 16, '#2a5a8a'); planta(x, 4, 74); planta(x, 148, 74); return { int: true, chao: 82 }; },
  bar: (x, a) => { parede(x, '#c8a070', 56, 'tijolo'); piso(x, 56, '#8a6a4a', 'piso'); balcao(x, 8, 68, 64); garrafas(x, 10, 26, 58); tv(x, 112, 14, 22); for (const i of [90, 124]) { mesa(x, i, 80, 22, '#e8e0d0'); cadeiraPlastico(x, i - 6, 82); cadeiraPlastico(x, i + 20, 82); } acende(40, 8, 8); acende(110, 8, 8); return { int: true, chao: 80 }; },
  restaurante: (x, a) => { parede(x, '#d8b890', 56); piso(x, 56, '#a87a5a', 'taco'); quadro(x, 60, 10, 40, 22, '#2a3a2a'); for (let k = 0; k < 4; k++) { const b = 6 + k * 40; mesa(x, b, 80, 28, '#d83a3a'); for (let i = b; i < b + 28; i += 4) R(x, i, 68, 2, 3, '#f0ece0'); } acende(30, 8, 8); acende(130, 8, 8); return { int: true, chao: 80 }; },
  balada: (x, a) => { R(x, 0, 0, W, H, '#120a1a'); for (let k = 0; k < 14; k++) { const c = ['#ff3a8a', '#3ac8ff', '#c8ff3a', '#ffb03a'][k % 4]; x.globalAlpha = 0.25; for (let j = 0; j < 60; j++) P(x, 80 + (k - 7) * j * 0.35, j, c); x.globalAlpha = 1; } disco(x, 80, 6, 5, '#c8c8d0'); R(x, 0, 66, W, 24, '#2a1a30'); for (let i = 0; i < W; i += 10) R(x, i, 66, 10, 24, (i / 10) % 2 ? '#3a2a50' : '#2a1a3a'); return { int: true, chao: 78 }; },
  academia: (x, a) => { parede(x, '#d8d8d0', 58); piso(x, 58, '#3a3a40', 'cimento'); espelho(x, 10, 10, 60, 36); halteres(x, 84, 74); for (let i = 0; i < W; i += 40) acende(i + 20, 4, 6, '#f0f4ff'); return { int: true, chao: 78 }; },
  igreja: (x, a) => { parede(x, '#f0e8d8', 58); piso(x, 58, '#c8a880', 'piso'); vitral(x, 20, 8); vitral(x, 124, 8); R(x, 64, 22, 32, 36, '#8a6a4a'); R(x, 78, 8, 4, 14, '#e8c860'); R(x, 74, 12, 12, 3, '#e8c860'); for (let k = 0; k < 3; k++) R(x, 10 + k * 50, 72, 40, 4, '#7a5432'); return { int: true, chao: 82 }; },
  barbearia: (x, a) => { parede(x, '#3a3a44', 56, 'tijolo'); piso(x, 56, '#e8e8e8', 'piso'); for (let i = 0; i < W; i += 8) for (let j = 56; j < H; j += 8) if ((i + j) % 16 === 0) R(x, i, j, 8, 8, '#1a1a1e'); espelho(x, 30, 12, 40, 26); espelho(x, 96, 12, 40, 26); R(x, 6, 14, 6, 40, '#f0f0f0'); for (let j = 14; j < 54; j += 6) R(x, 6, j, 6, 3, '#d83a3a'); acende(50, 6, 8); acende(116, 6, 8); return { int: true, chao: 78 }; },
  oficina: (x, a) => { parede(x, '#8a8a80', 58); piso(x, 58, '#5a5a58', 'cimento'); for (let i = 10; i < 60; i += 8) R(x, i, 20, 2, 12, '#3a3a40'); R(x, 70, 30, 60, 3, '#e8b030'); carro(x, 80, 66, '#3a8ac8'); pneu(x, 14, 80); pneu(x, 26, 80); pneu(x, 20, 72); return { int: true, chao: 80 }; },
  shopping: (x, a) => { parede(x, '#f0ece8', 60); piso(x, 60, '#e0d8d0', 'porcelanato'); for (let k = 0; k < 4; k++) { const b = 4 + k * 40; R(x, b, 14, 36, 44, '#c8d8e8'); R(x, b, 8, 36, 6, ['#e83a6a', '#3a6ae8', '#30b860', '#e8a030'][k]); R(x, b + 4, 30, 10, 26, '#f0f0f0'); R(x, b + 20, 34, 10, 22, '#2a2a30'); acende(b + 18, 30, 6, '#fff8e0'); } return { int: true, chao: 80 }; },
  cinema: (x, a) => { R(x, 0, 0, W, H, '#1a1014'); R(x, 20, 8, 120, 40, escuro(a.periodo) ? '#c8d8f0' : '#a8c0e0'); acende(80, 28, 14, '#c8d8ff'); for (let j = 58; j < H; j += 10) for (let i = 4; i < W; i += 10) R(x, i, j, 8, 7, '#8a1a2a'); return { int: true, chao: 86 }; },
  delegacia: (x, a) => { parede(x, '#c8d0c8', 58); piso(x, 58, '#9a9a90', 'piso'); balcao(x, 20, 76, 70, '#6a6a60'); R(x, 120, 10, 22, 16, '#2a6a3a'); R(x, 124, 14, 14, 8, '#e8d030'); quadro(x, 20, 12, 30, 20, '#e8e0c8'); for (let i = 108; i < 150; i += 10) R(x, i, 40, 8, 24, '#5a6068'); return { int: true, chao: 80 }; },
  forum: (x, a) => { parede(x, '#d8c8a8', 58, 'tijolo'); piso(x, 58, '#8a6a4a', 'taco'); R(x, 50, 26, 60, 32, '#6a4a2a'); R(x, 48, 24, 64, 4, '#8a6a4a'); R(x, 76, 6, 8, 14, '#c8a040'); R(x, 70, 8, 20, 2, '#c8a040'); for (let k = 0; k < 2; k++) R(x, 8 + k * 112, 70, 32, 4, '#7a5432'); return { int: true, chao: 82 }; },
  hospital: (x, a) => { parede(x, '#e8f0f0', 58); piso(x, 58, '#c8d8d8', 'piso'); maca(x, 20, 78); R(x, 64, 6, 2, 52, '#a8b0b0'); R(x, 66, 6, 30, 46, '#a8d0c8'); monitorPc(x, 110, 28); R(x, 116, 36, 1, 30, '#5a5a60'); return { int: true, chao: 80 }; },
  consultorio: (x, a) => { parede(x, '#e8eef0', 58); piso(x, 58, '#c8c0b8', 'piso'); mesa(x, 20, 78, 40, '#e8e8e8'); monitorPc(x, 30, 54); maca(x, 100, 78); quadro(x, 70, 16, 16, 12, '#f0f0e0'); return { int: true, chao: 80 }; },
  sala_aula: (x, a) => { parede(x, '#e8e0c0', 58); piso(x, 58, '#b89878', 'taco'); R(x, 24, 10, 112, 34, '#2a5a3a'); R(x, 24, 44, 112, 3, '#8a6a4a'); for (let k = 0; k < 6; k++) R(x, 34 + k * 14, 18 + (k % 3) * 6, 8, 1, '#e8e8e0'); carteiras(x, 82); janelaInt(x, 144, 14, 14, 20, a); return { int: true, chao: 82 }; },
  faculdade: (x, a) => { parede(x, '#d8d4cc', 56); piso(x, 56, '#7a6a5a', 'taco'); R(x, 30, 6, 100, 40, '#f0f0f0'); R(x, 40, 12, 40, 3, '#3a6ab0'); R(x, 40, 18, 70, 2, '#8a8a90'); R(x, 40, 23, 60, 2, '#8a8a90'); carteiras(x, 76); carteiras(x, 88, 4); return { int: true, chao: 84 }; },
  escritorio: (x, a) => { parede(x, '#e0e4e8', 56); piso(x, 56, '#7a8088', 'piso'); janelaInt(x, 8, 8, 50, 26, a); for (const i of [70, 116]) { mesa(x, i, 76, 34, '#c8c8c8'); monitorPc(x, i + 10, 52); } planta(x, 150, 74); return { int: true, chao: 80 }; },
  fabrica: (x, a) => { parede(x, '#7a8088', 52, 'tijolo'); piso(x, 52, '#5a5a58', 'cimento'); R(x, 0, 62, W, 6, '#3a3a40'); for (let i = 0; i < W; i += 6) R(x, i, 63, 3, 4, '#5a5a60'); for (let k = 0; k < 5; k++) R(x, 10 + k * 30, 56, 14, 6, '#c8a060'); for (let i = 0; i < W; i += 40) acende(i + 20, 4, 8, '#e8f4ff'); R(x, 120, 20, 30, 32, '#4a6a8a'); return { int: true, chao: 80 }; },
  loja: (x, a) => { parede(x, '#f0e8d8', 58); piso(x, 58, '#d8d0c0', 'piso'); prateleira(x, 6, 70); prateleira(x, 40, 70); balcao(x, 96, 76, 56, '#c83a3a'); R(x, 110, 50, 16, 10, '#2a2a30'); acende(80, 6, 8, '#fff8e0'); return { int: true, chao: 80 }; },
  estudio_tv: (x, a) => { R(x, 0, 0, W, H, '#14203a'); R(x, 30, 8, 100, 46, '#1a4a8a'); for (let j = 10; j < 52; j += 6) R(x, 32, j, 96, 1, '#2a6ab0'); disco(x, 80, 30, 14, '#3a8ad8'); R(x, 66, 28, 28, 4, '#f0d040'); R(x, 0, 60, W, 30, '#0e1424'); R(x, 40, 62, 80, 14, '#c83a3a'); R(x, 40, 62, 80, 2, '#f0d040'); for (let i = 10; i < W; i += 30) acende(i, 2, 10, '#c8e0ff'); return { int: true, chao: 76 }; },
  cela: (x, a) => { parede(x, '#8a9a88', 58, 'descasca'); piso(x, 58, '#6a6a64', 'cimento'); beliche(x, 8, 76); beliche(x, 116, 76); R(x, 60, 14, 40, 22, '#4a5a4a'); grade(x, 62, 16, 36, 18); ventiladorTeto(x, 80); R(x, 50, 44, 50, 1, '#5a5a60'); for (const [i, c] of [[56, '#e8e0d0'], [72, '#c84a3a'], [86, '#3a6ab0']] as [number, string][]) R(x, i, 45, 8, 9, c); return { int: true, chao: 80 }; },
  corredor: (x, a) => { parede(x, '#9aa698', 60, 'descasca'); piso(x, 60, '#7a7a72', 'cimento'); for (let k = 0; k < 4; k++) { R(x, 4 + k * 40, 14, 32, 46, '#2a2e34'); grade(x, 4 + k * 40, 14, 32, 46); } for (let i = 20; i < W; i += 40) acende(i, 4, 6, '#e8f4ff'); return { int: true, chao: 82 }; },
  pavilhao: (x, a) => { parede(x, '#8a968a', 40, 'descasca'); R(x, 0, 30, W, 4, '#5a5a60'); for (let k = 0; k < 6; k++) { R(x, 4 + k * 26, 6, 20, 24, '#2a2e34'); grade(x, 4 + k * 26, 6, 20, 24); } grade(x, 0, 34, W, 8); piso(x, 52, '#7a7a72', 'cimento'); R(x, 0, 40, W, 12, '#8a968a'); return { int: true, chao: 82 }; },
  refeitorio: (x, a) => { parede(x, '#c8ccc0', 56); piso(x, 56, '#8a8a84', 'piso'); for (let k = 0; k < 2; k++) { R(x, 10, 66 + k * 12, 140, 3, '#a8b0b8'); R(x, 10, 70 + k * 12, 140, 2, '#8a9098'); } grade(x, 120, 8, 30, 20); return { int: true, chao: 86 }; },
  oficina_cadeia: (x, a) => { parede(x, '#9a9a90', 56, 'descasca'); piso(x, 56, '#6a6a64', 'cimento'); for (let k = 0; k < 3; k++) { R(x, 10 + k * 50, 66, 40, 4, '#8a6a4a'); R(x, 12 + k * 50, 70, 2, 10, '#5a4a3a'); R(x, 46 + k * 50, 70, 2, 10, '#5a4a3a'); } for (let i = 20; i < 140; i += 10) R(x, i, 20, 1, 10, '#5a5a60'); return { int: true, chao: 82 }; },
  aula_cadeia: (x, a) => { parede(x, '#c8c8b0', 58, 'descasca'); piso(x, 58, '#7a7a72', 'cimento'); R(x, 30, 10, 90, 30, '#2a4a3a'); carteiras(x, 82); grade(x, 132, 12, 20, 20); return { int: true, chao: 82 }; },
  visitas: (x, a) => { parede(x, '#d0d4c8', 56); piso(x, 56, '#9a9a92', 'piso'); for (let k = 0; k < 3; k++) { mesa(x, 10 + k * 50, 80, 30, '#c8c8c8'); cadeiraPlastico(x, 6 + k * 50, 82, '#3a6ac8'); cadeiraPlastico(x, 36 + k * 50, 82, '#3a6ac8'); } janelaInt(x, 70, 10, 24, 18, a); grade(x, 70, 10, 24, 18); return { int: true, chao: 80 }; },
  enfermaria: (x, a) => { parede(x, '#dce4e0', 58, 'descasca'); piso(x, 58, '#a8b0ac', 'piso'); maca(x, 10, 78); maca(x, 60, 78); maca(x, 110, 78); grade(x, 70, 8, 24, 18); return { int: true, chao: 80 }; },
};
DESENHO.casa = DESENHO.casa_popular;

/** As camadas de clima e festa que vão por cima (desenhadas; a chuva animada é CSS). */
function festa(x: X, a: Ambiente, int: boolean) {
  if (a.festa === 'sao_joao') bandeirinhas(x, int ? 4 : 6);
  if (a.festa === 'natal') { luzesNatal(x, int ? 3 : 5); if (int) { for (let j = 0; j < 22; j++) R(x, 150 - j / 2, 58 + j, j + 1, 1, '#2a7a3a'); for (let k = 0; k < 6; k++) P(x, 144 + (k * 7) % 12, 64 + k * 3, ['#ff4040', '#ffd040', '#40a0ff'][k % 3]); } }
  if (a.festa === 'carnaval') confetes(x);
  if (a.festa === 'natal' && !int && escuro(a.periodo)) fogos(x);
}
/** Desenha (ou pega do cache) e devolve a imagem do cenário + a linha do chão. */
export function cenaURL(a: Ambiente): { url: string; chao: number; int: boolean } {
  const id = DESENHO[a.id] ? a.id : 'rua'; const k = `${id}|${a.periodo}|${a.clima}|${a.festa}|${a.frio ? 1 : 0}`;
  const pronto = cache.get(k); if (pronto) { const [u, c, i] = pronto.split('§'); return { url: u, chao: +c, int: i === '1' }; }
  if (typeof document === 'undefined') return { url: '', chao: 76, int: false };
  semente = [...id].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 2147483646, 7) + 1;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false;
  const r = DESENHO[id](x, a); festa(x, a, r.int); luz(x, a, r.int); brilhar(x, a);
  const url = c.toDataURL(); if (cache.size > 120) cache.delete(cache.keys().next().value as string); cache.set(k, `${url}§${r.chao}§${r.int ? 1 : 0}`);
  return { url, chao: r.chao, int: r.int };
}
export const cenasDisponiveis = () => Object.keys(DESENHO);
/** Veículo pequeno pra transição de viagem (canvas 48×24). */
export function veiculoURL(tipo: 'onibus' | 'carro' | 'moto'): string {
  if (typeof document === 'undefined') return ''; const c = document.createElement('canvas'); c.width = 48; c.height = 24; const x = c.getContext('2d')!;
  if (tipo === 'onibus') onibus(x, 2, 22); else if (tipo === 'carro') carro(x, 12, 22, '#c83a3a'); else { R(x, 14, 12, 14, 4, '#c83a3a'); R(x, 24, 8, 4, 4, '#2a2a30'); disco(x, 16, 19, 3, '#1a1a1e'); disco(x, 30, 19, 3, '#1a1a1e'); R(x, 18, 6, 6, 6, '#3a3a44'); disco(x, 21, 4, 2, '#e8b48a'); }
  return c.toDataURL();
}
