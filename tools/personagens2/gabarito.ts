// Gera o gabarito v2 (guia de posição pra quem desenha os assets): tela 1024×1536 com grade, linha do
// chão, centro, recorte do corpo no jogo, zona do retrato e as alturas de referência do adulto e da criança.
//   node tools/personagens2/gabarito.ts
// Saída: assets/personagens2/gabarito/gabarito_v2.png (com fundo) e gabarito_v2_transparente.png.
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '../..'), P2 = join(RAIZ, 'assets/personagens2');
const M = JSON.parse(readFileSync(join(P2, 'manifesto.json'), 'utf8'));
const W = M.tela_mestre.largura, H = M.tela_mestre.altura, R = M.recorte_corpo;
/** Alturas de referência (mestre). O corpo novo pode variar: as âncoras reais vêm com cada corpo. */
export const REF_ADULTO: [string, number][] = [['topo da cabeça', 176], ['olhos', 262], ['queixo', 349], ['ombros', 400], ['peito', 520], ['cintura', 700], ['quadril', 790], ['virilha', 860], ['joelhos', 1150], ['tornozelos', 1430], ['chão', 1472]];
const REF_CRIANCA: [string, number][] = [['topo criança 8a', 612], ['olhos criança', 690], ['ombros criança', 800]];

function svg(fundo: boolean): string {
  const l: string[] = [];
  if (fundo) l.push(`<rect width="${W}" height="${H}" fill="#f4f1ec"/>`);
  for (let x = 0; x <= W; x += 16) l.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${x % 64 ? '#00000010' : '#00000026'}" stroke-width="1"/>`);
  for (let y = 0; y <= H; y += 16) l.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${y % 64 ? '#00000010' : '#00000026'}" stroke-width="1"/>`);
  l.push(`<rect x="${R.x}" y="${R.y}" width="${R.largura}" height="${R.altura}" fill="none" stroke="#2a6ad8" stroke-width="3" stroke-dasharray="12 8"/>`);
  l.push(`<text x="${R.x + 8}" y="40" font-family="sans-serif" font-size="22" fill="#2a6ad8">área que aparece no jogo (${R.largura}×${R.altura})</text>`);
  l.push(`<line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" stroke="#d83a3a" stroke-width="2"/>`);
  l.push(`<rect x="384" y="140" width="256" height="256" fill="#ffc93c22" stroke="#c88a10" stroke-width="3"/><text x="390" y="134" font-family="sans-serif" font-size="20" fill="#a06a00">retrato (adulto)</text>`);
  for (const [n, y] of REF_ADULTO) l.push(`<line x1="${R.x}" y1="${y}" x2="${R.x + R.largura}" y2="${y}" stroke="${n === 'chão' ? '#000' : '#1a8a4a'}" stroke-width="${n === 'chão' ? 4 : 2}"/><text x="6" y="${y + 5}" font-family="sans-serif" font-size="15" fill="#1a6a3a">${n} ${y}</text>`);
  for (const [n, y] of REF_CRIANCA) l.push(`<line x1="${R.x + R.largura - 120}" y1="${y}" x2="${R.x + R.largura}" y2="${y}" stroke="#a03ac8" stroke-width="2"/><text x="${R.x + R.largura + 6}" y="${y + 5}" font-family="sans-serif" font-size="15" fill="#7a2a9a">${n} ${y}</text>`);
  l.push(`<text x="12" y="${H - 34}" font-family="sans-serif" font-size="18" fill="#333">1024×1536 · 1 pixel do jogo = bloco de 4×4 · quadradinho = 16 px, quadrado = 64 px</text><text x="12" y="${H - 12}" font-family="sans-serif" font-size="18" fill="#333">centro x=512 (linha vermelha) · chão y=1472 · alturas de referência do adulto padrão (esquerda) e da criança (direita)</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${l.join('')}</svg>`;
}
mkdirSync(join(P2, 'gabarito'), { recursive: true });
await sharp(Buffer.from(svg(true))).png().toFile(join(P2, 'gabarito/gabarito_v2.png'));
await sharp(Buffer.from(svg(false))).png().toFile(join(P2, 'gabarito/gabarito_v2_transparente.png'));
console.log('gabarito em assets/personagens2/gabarito/');
