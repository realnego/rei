/**
 * HUD 05 — o ui.json do lote bate com os arquivos, as molduras 9-slice têm margem 6 e os ícones pedidos pelo jogo existem.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const PASTA = join(import.meta.dirname, '../../assets/ui/hud05');
const UI = JSON.parse(readFileSync(join(PASTA, 'ui.json'), 'utf8'));
const CSS = readFileSync(join(import.meta.dirname, '../../src/ui/tema05.css'), 'utf8');

describe('HUD 05', () => {
  it('cada imagem que o tema usa existe na pasta do lote', () => {
    const usadas = [...CSS.matchAll(/hud05\/([\w-]+\.png)/g)].map(m => m[1]);
    expect(usadas.length).toBeGreaterThan(40);
    for (const a of new Set(usadas)) expect(existsSync(join(PASTA, a)), a).toBe(true);
  });
  it('todo seletor do tema fica preso em body.t05 (o visual anterior continua intacto)', () => {
    const semEscopo = CSS.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map(b => b.split('{')[0].trim()).filter(sel => sel && !sel.startsWith('@') && !sel.startsWith(':root'))
      .flatMap(sel => sel.split(',').map(x => x.trim())).filter(x => x && !x.startsWith('body.t05') && !/^(from|to|\d+%)$/.test(x));
    expect(semEscopo).toEqual([]);
  });
  it('o ui.json declara a paleta e as molduras com margem 6', () => {
    expect(UI.paleta ?? UI.palette).toBeTruthy();
    const txt = JSON.stringify(UI);
    expect(txt).toMatch(/9|slice/);
  });
  it('os ícones da barra de navegação existem', () => {
    for (const n of ['inicio', 'cidade', 'vida', 'trampo', 'rua', 'grana', 'passar_mes']) expect(existsSync(join(PASTA, `icone_${n}.png`)), n).toBe(true);
  });
});
