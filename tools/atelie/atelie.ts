// Bancada do desenhista (só desenvolvimento): mostra a amostra pixelizada, a grande e o retrato.
import { AMOSTRA, ALT, LARG, desenharGrande, desenharPessoa } from '../../src/arte/desenho/pessoa';

const area = document.getElementById('area')!;
function mostrar(c: HTMLCanvasElement, w: number, h: number, nome: string): void {
  const f = document.createElement('figure');
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  const cap = document.createElement('figcaption'); cap.textContent = nome;
  f.append(c, cap); area.append(f);
}
const px = desenharPessoa(AMOSTRA);
const c1 = document.createElement('canvas'); c1.width = LARG; c1.height = ALT; c1.getContext('2d')!.putImageData(px, 0, 0);
mostrar(c1, LARG * 3, ALT * 3, 'no jogo (pixel 3×)');
const ret = document.createElement('canvas'); ret.width = 48; ret.height = 48;
ret.getContext('2d')!.drawImage(c1, 24, 2, 48, 48, 0, 0, 48, 48);
mostrar(ret, 192, 192, 'retrato (4×)');
mostrar(desenharGrande(AMOSTRA), LARG * 3, ALT * 3, 'antes de pixelizar');
(window as unknown as { pronto: boolean }).pronto = true;
