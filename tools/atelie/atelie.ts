// Bancada do desenhista (só desenvolvimento): uma turma sorteada como o jogo sorteia, com o
// corpo e o retrato de cada um, e o tempo de desenho. ?seed=N muda a turma.
import { pessoaURL } from '../../src/arte/desenho/jogo';
import { sorteio } from '../../src/arte/desenho/pincel';
import type { RostoDoJogo } from '../../src/arte/desenho/aparencia';

const area = document.getElementById('area')!;
const semente = new URLSearchParams(location.search).get('seed') ?? '1';
const rnd = sorteio('turma' + semente);
const R = (n: number) => Math.floor(rnd() * n);
const ACC = ['glasses', 'earring', 'cap', 'chain', 'shades', 'bandana', 'tie', 'scar'];
const turma: RostoDoJogo[] = [];
for (let i = 0; i < 16; i++) {
  const g = rnd() < 0.5 ? 'm' : 'f', old = rnd() < 0.18;
  const f: RostoDoJogo = { g, sk: R(6), hc: R(5), hs: R(9), ey: R(2), mo: R(4), bd: g === 'm' && rnd() < 0.4 ? 1 + R(3) : 0, brow: 0, old, acc: rnd() < 0.35 ? [ACC[R(ACC.length)]] : [], sh: R(10), bg: R(10) };
  if (i === 14) f.kidA = 6;
  if (i === 15) { f.acc = ['cop', 'copcap']; f.g = 'm'; }
  if (i === 13) f.acc = ['doc'];
  turma.push(f);
}
const fundo = (x: CanvasRenderingContext2D) => { x.fillStyle = '#3a3f52'; x.fillRect(0, 0, 96, 96); };
const t0 = performance.now();
for (const f of turma) {
  const fig = document.createElement('figure');
  const corpo = new Image(); corpo.src = pessoaURL(f, 'b', 192, 448, fundo, 'x'); corpo.width = 144; corpo.height = 336;
  const ret = new Image(); ret.src = pessoaURL(f, 'p', 192, 448, fundo, 'x'); ret.width = 72; ret.height = 72;
  corpo.style.imageRendering = ret.style.imageRendering = 'pixelated';
  fig.append(corpo, ret);
  area.append(fig);
}
const ms = (performance.now() - t0) / turma.length;
const cap = document.createElement('p'); cap.textContent = `${ms.toFixed(0)} ms por pessoa (corpo + retrato)`; cap.id = 'tempo';
document.body.append(cap);
(window as unknown as { pronto: boolean }).pronto = true;

// ?perfil=1: quanto tempo cada etapa leva, numa pessoa
import { desenharGrande, AMOSTRA, LARG, ALT } from '../../src/arte/desenho/pessoa';
import { reduzir, quantizar, contornar } from '../../src/arte/desenho/pincel';
if (new URLSearchParams(location.search).get('perfil')) {
  const t: Record<string, number> = { grande: 0, reduzir: 0, quantizar: 0, contornar: 0 };
  for (let i = 0; i < 10; i++) {
    let a = performance.now(); const g = desenharGrande({ ...AMOSTRA, semente: 'p' + i }); t.grande += performance.now() - a;
    a = performance.now(); const d = reduzir(g, LARG, ALT); t.reduzir += performance.now() - a;
    a = performance.now(); quantizar(d, 40); t.quantizar += performance.now() - a;
    a = performance.now(); contornar(d, 0.55); t.contornar += performance.now() - a;
  }
  document.getElementById('tempo')!.textContent = Object.entries(t).map(([k, v]) => `${k} ${(v / 10).toFixed(1)}ms`).join(' · ');
}
