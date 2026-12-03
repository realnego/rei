/**
 * Motor de personagens v2 — o compositor no navegador. Carrega as camadas otimizadas sob demanda
 * (uma vez cada), tinge pela rampa, desenha camada por camada na resolução do jogo, aplica as máscaras
 * de oclusão e devolve o corpo recortado ou o retrato, com cache. Enquanto alguma imagem ainda está
 * carregando, devolve null e o jogo mostra o motor antigo; quando termina, avisa (aoCarregar).
 * Documento: docs/arte/motor-personagens-v2.md.
 */
import { tingir, quantis, type Raw } from './imagem';
import { planejar, type Manifesto, type Plano, type Visual } from './regras';

type Fundo = (x: CanvasRenderingContext2D) => void;
/** O que o motor oferece ao jogo e ao laboratório. */
export interface MotorV2 {
  manifesto: Manifesto;
  /** Corpo inteiro (recorte do manifesto, na resolução do jogo) ou null se ainda carregando. */
  corpoURL(v: Visual): string | null;
  /** Retrato quadrado (lado px) com o fundo do jogo, ou null se ainda carregando. */
  retratoURL(v: Visual, fundo: Fundo, chaveFundo: string, lado?: number): string | null;
  /** A composição inteira (tela do jogo), pro laboratório. */
  compor(v: Visual, extra?: { semMascaras?: boolean; soCamadas?: string[]; esconder?: string[] }): HTMLCanvasElement | null;
  plano(v: Visual): Plano;
  /** Pede todas as imagens do manifesto de uma vez (pra não piscar o motor antigo). */
  precarregar(): Promise<void>;
  /** Registra uma imagem extra (o laboratório usa pra testar arquivos importados na hora). */
  registrar(arquivo: string, url: string): void;
  limparCache(): void;
  estado(): { imagens: number; carregando: number; erros: string[]; composicoes: number };
}

/** Cria o motor. urlDe devolve o endereço de um arquivo de assets/personagens2/jogo/ (ou undefined). */
export function criarMotorV2(M: Manifesto, urlDe: (arquivo: string) => string | undefined, aoCarregar: () => void = () => {}): MotorV2 {
  const G = M.grade, W = Math.round(M.tela_mestre.largura / G), H = Math.round(M.tela_mestre.altura / G);
  const imgs = new Map<string, HTMLImageElement | null>(), carregando = new Set<string>(), erros: string[] = [], extras = new Map<string, string>();
  const crus = new Map<string, Raw>(), tintas = new Map<string, HTMLCanvasElement>(), prontos = new Map<string, string>();
  let aviso: ReturnType<typeof setTimeout> | null = null;
  const LIM = 300;
  const guardar = <K, V>(m: Map<K, V>, k: K, v: V) => { if (m.size >= LIM) m.delete(m.keys().next().value as K); m.set(k, v); return v; };

  function carregar(arq: string): Promise<void> {
    if (imgs.has(arq) || carregando.has(arq)) return Promise.resolve();
    const url = extras.get(arq) ?? urlDe(arq); if (!url) { imgs.set(arq, null); erros.push('não existe: ' + arq); return Promise.resolve(); }
    carregando.add(arq);
    return new Promise<void>(ok => { const im = new Image(); im.onload = () => { imgs.set(arq, im); fim(); }; im.onerror = () => { imgs.set(arq, null); erros.push('não carregou: ' + arq); fim(); };
      const fim = () => { carregando.delete(arq); if (!aviso) aviso = setTimeout(() => { aviso = null; aoCarregar(); }, 30); ok(); }; im.src = url; });
  }
  /** A imagem pronta, null se falhou, undefined se ainda carregando (e já pede). */
  function img(arq: string): HTMLImageElement | null | undefined { if (imgs.has(arq)) return imgs.get(arq)!; void carregar(arq); return undefined; }
  function cru(arq: string, im: HTMLImageElement): Raw {
    const c = crus.get(arq); if (c) return c;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const x = cv.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height); return guardar(crus, arq, { w: cv.width, h: cv.height, d: d.data });
  }
  /** A camada tingida (cache pela combinação arquivo + rampas). */
  /** O perfil de claridade da pele do corpo (pra igualar a pele desenhada nas roupas). undefined = ainda carregando. */
  const perfis = new Map<string, number[]>();
  function perfilPele(corpoId: string): number[] | undefined | null {
    const c = M.corpos[corpoId]; if (!c) return null; const p = perfis.get(corpoId); if (p) return p;
    const t = (c.tinta ?? []).find(x => x.canal === 'pele'); const ci = img(c.arquivo); if (ci === undefined) return undefined; if (!ci) return null;
    let mk: Raw | null = null; if (t?.mascara) { const mi = img(t.mascara); if (mi === undefined) return undefined; if (mi) mk = cru(t.mascara, mi); }
    const q = quantis(cru(c.arquivo, ci), mk); perfis.set(corpoId, q); return q;
  }
  function tingida(arq: string, im: HTMLImageElement, tinta: Plano['ops'][number]['tinta'], corpoId = ''): CanvasImageSource | undefined | null {
    if (!tinta.length) return im;
    const k = arq + '|' + (tinta.some(t => t.igualarPele) ? corpoId : '') + '|' + tinta.map(t => t.rampa.join(',') + '@' + (t.mascara ?? '') + '^' + (t.ate ?? 255) + (t.meio ? 'm' : '') + (t.degraus ? 'd' + t.degraus.join('.') : '')).join(';'); const c = tintas.get(k); if (c) return c;
    let r = cru(arq, im);
    for (const t of tinta) { let m: Raw | null = null; if (t.mascara) { const mi = img(t.mascara); if (mi === undefined) return undefined; if (mi) m = cru(t.mascara, mi); } let alvo: number[] | undefined; if (t.igualarPele) { const q = perfilPele(corpoId); if (q === undefined) return undefined; alvo = q ?? undefined; } r = tingir(r, t.rampa, m, t.ate ?? 255, !!t.meio, t.degraus, alvo); }
    const cv = document.createElement('canvas'); cv.width = r.w; cv.height = r.h; cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.d), r.w, r.h), 0, 0);
    return guardar(tintas, k, cv);
  }
  const nova = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; return { c, x }; };

  function compor(v: Visual, extra: { semMascaras?: boolean; soCamadas?: string[]; esconder?: string[] } = {}): HTMLCanvasElement | null {
    const P = planejar(M, v); if (!P.ops.length) return null;
    const camadas = new Map<string, ReturnType<typeof nova>>(); let espera = false;
    for (const o of P.ops) {
      if (extra.soCamadas && !extra.soCamadas.includes(o.camada)) continue;
      const im = img(o.arquivo); if (im === undefined) { espera = true; continue; } if (!im) continue;
      const src = tingida(o.arquivo, im, o.tinta, v.corpo); if (src === undefined) { espera = true; continue; } if (!src) continue;
      const L = camadas.get(o.camada) ?? camadas.set(o.camada, nova()).get(o.camada)!;
      // as camadas otimizadas já estão na resolução do jogo (mestre ÷ grade); posição e escala vêm do mestre
      L.x.drawImage(src, Math.round(o.x / G), Math.round(o.y / G), Math.round(im.naturalWidth * o.escala), Math.round(im.naturalHeight * o.escala));
    }
    if (!extra.semMascaras) {
      const corpo = M.corpos[v.corpo], L = camadas.get('corpo');
      // o laboratório pode pedir máscaras do corpo direto (testar oclusão sem roupa)
      const esc = [...new Set([...P.esconde, ...(extra.esconder ?? [])])].filter(m => corpo.mascaras?.[m]);
      for (const m of esc) { const mi = img(corpo.mascaras![m]); if (mi === undefined) { espera = true; continue; } if (mi && L) { L.x.globalCompositeOperation = 'destination-out'; L.x.drawImage(mi, 0, 0); L.x.globalCompositeOperation = 'source-over'; } }
      for (const r of P.recortes) { const mi = img(r.mascara); if (mi === undefined) { espera = true; continue; } const L2 = camadas.get(r.camada); if (mi && L2) { L2.x.globalCompositeOperation = 'destination-out'; L2.x.drawImage(mi, Math.round(r.x / G), Math.round(r.y / G), Math.round(mi.naturalWidth * r.escala), Math.round(mi.naturalHeight * r.escala)); L2.x.globalCompositeOperation = 'source-over'; } }
    }
    // boné e afins: o que das camadas-alvo passa acima da borda de cima da peça some (cabelo volumoso não fura o boné)
    if (!extra.semMascaras) for (const r of P.cortaAcima ?? []) {
      const L = camadas.get(r.camada); if (!L) continue; const d = L.x.getImageData(0, 0, W, H).data; let topo = -1;
      for (let y = 0; y < H && topo < 0; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 0) { topo = y; break; }
      if (topo > 0) for (const a of r.alvos) camadas.get(a)?.x.clearRect(0, 0, W, topo);
    }
    if (espera) return null;
    const F = nova(); const ord = [...camadas.keys()].sort((a, b) => M.ordem.indexOf(a) - M.ordem.indexOf(b));
    for (const k of ord) F.x.drawImage(camadas.get(k)!.c, 0, 0);
    return F.c;
  }
  const chave = (v: Visual) => JSON.stringify([v.corpo, v.idade, v.expr ?? '', Object.entries(v.itens).sort(), Object.entries(v.rampas).sort()]);

  return {
    manifesto: M,
    corpoURL(v) {
      const k = 'c' + chave(v); const p = prontos.get(k); if (p) return p;
      const F = compor(v); if (!F) return null; const R = M.recorte_corpo, c = document.createElement('canvas');
      c.width = Math.round(R.largura / G); c.height = Math.round(R.altura / G); const x = c.getContext('2d')!; x.imageSmoothingEnabled = false;
      x.drawImage(F, Math.round(R.x / G), Math.round(R.y / G), c.width, c.height, 0, 0, c.width, c.height);
      return guardar(prontos, k, c.toDataURL());
    },
    retratoURL(v, fundo, chaveFundo, lado = 96) {
      const k = 'r' + lado + chaveFundo + chave(v); const p = prontos.get(k); if (p) return p;
      const F = compor(v); if (!F) return null; const q = M.corpos[v.corpo].retrato, c = document.createElement('canvas'); c.width = lado; c.height = lado;
      const x = c.getContext('2d')!; fundo(x); x.imageSmoothingEnabled = false;
      x.drawImage(F, Math.round(q.x / G), Math.round(q.y / G), Math.round(q.lado / G), Math.round(q.lado / G), 0, 0, lado, lado);
      return guardar(prontos, k, c.toDataURL());
    },
    compor,
    plano: v => planejar(M, v),
    precarregar() {
      const arqs = new Set<string>();
      for (const c of Object.values(M.corpos)) { arqs.add(c.arquivo); Object.values(c.mascaras ?? {}).forEach(a => arqs.add(a)); (c.tinta ?? []).forEach(t => t.mascara && arqs.add(t.mascara)); }
      for (const it of Object.values(M.itens)) { for (const p of it.partes) { Object.values(p.arquivos).forEach(a => arqs.add(a)); (p.tinta ?? []).forEach(t => t.mascara && arqs.add(t.mascara)); Object.values(p.expr ?? {}).forEach(e => Object.values(e).forEach(a => arqs.add(a))); } (it.recorta ?? []).forEach(r => arqs.add(r.mascara)); }
      return Promise.all([...arqs].map(carregar)).then(() => undefined);
    },
    registrar(arq, url) { extras.set(arq, url); imgs.delete(arq); crus.delete(arq); tintas.clear(); prontos.clear(); },
    limparCache() { tintas.clear(); prontos.clear(); crus.clear(); perfis.clear(); },
    estado: () => ({ imagens: imgs.size, carregando: carregando.size, erros: [...erros], composicoes: prontos.size }),
  };
}
