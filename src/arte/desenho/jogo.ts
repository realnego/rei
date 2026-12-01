// A ponte entre o desenhista novo e o jogo: o mesmo formato que o desenho antigo entregava
// (corpo 192×448 = o pixel do jogo a 2×, retrato 96×96 com o fundo do jogo, e a versão piscando),
// com cache para cada pessoa ser desenhada uma vez só.
// Implementa: design/arte/guia-personagens.md.
import { aparenciaDe, type RostoDoJogo } from './aparencia';
import { ALT, LARG, desenharBase, detalhar, quadroRetrato, type Aparencia } from './pessoa';

const LIMITE = 400;
const bases = new Map<string, ImageData>();
const urls = new Map<string, string>();

function lembrar<K, V>(m: Map<K, V>, k: K, v: V): V {
  if (m.size >= LIMITE) m.delete(m.keys().next().value as K);
  m.set(k, v);
  return v;
}

/** A pessoa no pixel do jogo, num canvas 96×224 (com ou sem os olhos fechados). */
function pessoaCanvas(a: Aparencia, piscando: boolean): HTMLCanvasElement {
  const chave = JSON.stringify({ ...a, expr: undefined, rugas: undefined }); // a base não depende do rosto do momento
  const base = bases.get(chave) ?? lembrar(bases, chave, desenharBase(a));
  const d = new ImageData(new Uint8ClampedArray(base.data), LARG, ALT);
  detalhar(d, { ...a, piscando });
  const c = document.createElement('canvas');
  c.width = LARG; c.height = ALT;
  c.getContext('2d')!.putImageData(d, 0, 0);
  return c;
}

/**
 * A imagem de uma pessoa do jogo.
 * modo: 'b' corpo, 'bb' corpo piscando, 'p' retrato, 'pb' retrato piscando.
 * fundo: desenha o fundo do retrato (o mesmo do jogo); chaveFundo o identifica no cache.
 */
export function pessoaURL(f: RostoDoJogo, modo: string, largura: number, altura: number, fundo: (x: CanvasRenderingContext2D) => void, chaveFundo: string): string {
  const a = aparenciaDe(f), retrato = modo === 'p' || modo === 'pb', piscando = modo === 'bb' || modo === 'pb';
  const chave = `${modo}|${retrato ? chaveFundo : `${largura}x${altura}`}|${JSON.stringify(a)}`;
  const pronto = urls.get(chave);
  if (pronto) return pronto;
  const src = pessoaCanvas(a, piscando);
  const c = document.createElement('canvas');
  const x = c.getContext('2d')!;
  if (retrato) {
    c.width = 96; c.height = 96;
    fundo(x);
    x.imageSmoothingEnabled = false;
    const q = quadroRetrato(a);
    x.drawImage(src, q.x, q.y, q.lado, q.lado, 0, 0, 96, 96);
  } else {
    c.width = largura; c.height = altura;
    x.imageSmoothingEnabled = false;
    x.drawImage(src, 0, 0, largura, altura);
  }
  return lembrar(urls, chave, c.toDataURL());
}
