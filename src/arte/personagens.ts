// A arte de personagens feita como imagem (assets/personagens/*.png, registrada em
// data/arte_personagens.json). Quando uma pessoa tem imagem carregada, o jogo usa ela no corpo e no
// retrato; quando não tem, continua o desenho por código (pxPerson2 em src/main.ts).
// Implementa: design/arte/guia-personagens.md.
import R from '../../data/arte_personagens.json';
import { escolherDoBanco, opcoesDeJogador, quadroDoRetrato, type Pedido, type Registro } from '../game/arte-escolha';

export const REGISTRO = (R as unknown as { personagens: Registro }).personagens;

// As imagens entram no build (na build de arquivo único, dentro do próprio HTML).
const URLS = import.meta.glob('../../assets/personagens/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const urlDe = (arquivo: string): string | undefined => URLS[`../../assets/personagens/${arquivo}`];

const imagens = new Map<string, HTMLImageElement>();
const cache = new Map<string, string>();

/** Carrega todas as imagens registradas. Resolve quando todas terminaram, mesmo as que falharam. */
export function carregarArte(): Promise<void> {
  const pedidos: [string, string][] = [];
  for (const id of Object.keys(REGISTRO)) {
    if (urlDe(REGISTRO[id].arquivo)) pedidos.push([id, REGISTRO[id].arquivo]);
    const r = REGISTRO[id].retrato;
    if (r && urlDe(r)) pedidos.push([id + ':retrato', r]);
  }
  return Promise.all(pedidos.map(([chave, arquivo]) => new Promise<void>(ok => {
    const img = new Image();
    img.onload = () => { imagens.set(chave, img); ok(); };
    img.onerror = () => ok();
    img.src = urlDe(arquivo)!;
  }))).then(() => undefined);
}

/** A pessoa tem imagem pronta para desenhar. */
export function temArte(id: unknown): id is string {
  return typeof id === 'string' && imagens.has(id);
}

/**
 * O corpo inteiro numa tela do mesmo tamanho do desenho por código (largura × altura, a 2× do
 * pixel do jogo), em pé no chão e centrado.
 */
export function corpoURL(id: string, largura: number, altura: number): string {
  const chave = `c${id}:${largura}x${altura}`;
  const pronto = cache.get(chave);
  if (pronto) return pronto;
  const img = imagens.get(id)!, e = REGISTRO[id];
  const c = document.createElement('canvas');
  c.width = largura; c.height = altura;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  const k = Math.min(2, largura / e.largura, altura / e.altura);
  const w = Math.round(e.largura * k), h = Math.round(e.altura * k);
  x.drawImage(img, Math.round((largura - w) / 2), altura - h, w, h);
  const url = c.toDataURL();
  cache.set(chave, url);
  return url;
}

/** O retrato 96×96: o fundo que o jogo desenha, e por cima a cabeça e os ombros da imagem. */
export function retratoURL(id: string, fundo: (x: CanvasRenderingContext2D) => void, chaveFundo: string): string {
  const chave = `r${id}:${chaveFundo}`;
  const pronto = cache.get(chave);
  if (pronto) return pronto;
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const x = c.getContext('2d')!;
  fundo(x);
  const proprio = imagens.get(id + ':retrato');
  if (proprio) {
    // retrato desenhado à parte: ocupa o quadro todo, reduzido com suavização (é maior que 96)
    x.imageSmoothingQuality = 'high';
    x.drawImage(proprio, 0, 0, 96, 96);
  } else {
    const img = imagens.get(id)!, q = quadroDoRetrato(REGISTRO[id]);
    x.imageSmoothingEnabled = false;
    x.drawImage(img, q.x, q.y, q.lado, q.lado, 0, 0, 96, 96);
  }
  const url = c.toDataURL();
  cache.set(chave, url);
  return url;
}

/** A imagem do banco para uma pessoa sem imagem fixa, ou null. */
export function arteDoBanco(p: Pedido): string | null {
  const id = escolherDoBanco(REGISTRO, p);
  return id && temArte(id) ? id : null;
}

/** As imagens que aparecem como opção de rosto na criação de personagem. */
export function rostosDeJogador(): string[] {
  return opcoesDeJogador(REGISTRO).filter(temArte);
}
