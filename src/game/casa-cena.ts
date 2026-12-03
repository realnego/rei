/**
 * Casa montada (lotes 06 e 07): monta os cômodos da moradia com os móveis que o jogador tem de verdade.
 * Fundo vazio por cômodo; cada móvel entra pela âncora inferior, na ordem de profundidade (parede → tapete → chão → em cima).
 * Nada aparece sem estar no save. O que não cabe (ou o jogador guardou) vai pra lista de guardados, com o motivo.
 * Puro: sem DOM nem sorteio. A disposição escolhida fica salva por moradia em `Casa.lay`. Dados: `cena` em data/casa_moveis.json.
 */
import D from '../../data/casa_moveis.json';
import type { Casa, Disposicao } from './casa';

/** Desenho de um móvel: sprite do lote 06, tamanho e âncora local, onde fica. */
interface Arte { s: string; w: number; h: number; ax: number; ay: number; i: string; lugar: 'chao' | 'parede' | 'sobre' | 'tapete'; apoio?: number; em?: string[]; chao_ok?: boolean; cadeiras?: boolean }
interface Fundo { porta: [number, number] | null; parede: { x: number; y: number }[] }
interface ComodoDef { id: string; n: string; fundo: string; recebe: string[] }
const C = D.cena as unknown as {
  tam: [number, number]; piso_y: number; frente_y: number; pessoa_alt: number; x_min: number; x_max: number; folga: number;
  cadeira: { s: string; w: number; h: number; ax: number; ay: number }; fundos: Record<string, Fundo>; reformado: { de: string; para: string; pintura_piso: number };
  moradias: ComodoDef[][]; ordem: string[]; prioridade: string[]; sem_desenho: Record<string, string>; niveis_conforto: { ate: number; img: string; n: string }[]; arte: Record<string, Arte>;
};
const IT = D.itens as Record<string, { n: string; comodo: string; grupo?: string }>;
export const CENA_CASA = C;

/** Uma peça desenhada: posição da âncora (x, y) no fundo 320×176, camada e profundidade. */
export interface Peca { k: string; s: string; x: number; y: number; w: number; h: number; ax: number; ay: number; z: number; camada: 'parede' | 'tapete' | 'chao' | 'sobre' | 'cadeira'; quebrado: boolean; previa: boolean; espelho?: boolean }
/** Um cômodo montado. */
export interface ComodoMontado { id: string; n: string; fundo: string; pecas: Peca[] }
/** Por que um móvel que o jogador tem não aparece na cena. */
export type Motivo = 'escolha' | 'sem_espaco' | 'sem_apoio' | 'sem_arte' | 'fora';
export interface Guardado { k: string; motivo: Motivo; comodo?: string }
export interface CenaCasa { comodos: ComodoMontado[]; guardados: Guardado[] }

export const MOTIVO_TXT: Record<Motivo, string> = {
  escolha: 'guardado por ti', sem_espaco: 'não coube aqui', sem_apoio: 'sem móvel pra apoiar (cômoda, mesa ou escrivaninha)', sem_arte: 'sem desenho ainda (fica só na lista)', fora: 'no banheiro, fora da cena',
};
const nivel = (n: number) => Math.max(0, Math.min(C.moradias.length - 1, n | 0));
/** Cômodos da moradia, já com o fundo trocado quando a reforma deixou a casa nova. */
export function comodosDa(casa: number, ref: Record<string, number> = {}): ComodoDef[] {
  const R = C.reformado, reformada = (ref.pintura ?? 0) + (ref.piso ?? 0) >= R.pintura_piso;
  return C.moradias[nivel(casa)].map(c => ({ ...c, fundo: reformada && c.fundo === R.de ? R.para : c.fundo }));
}
/** A disposição salva dessa moradia (cria vazia se não tiver). */
export function disposicao(c: Casa, casa: number): Disposicao { c.lay = c.lay && typeof c.lay === 'object' ? c.lay : {}; const k = String(nivel(casa)); return (c.lay[k] = c.lay[k] && typeof c.lay[k] === 'object' ? c.lay[k] : {}); }
const ordemPadrao = (k: string) => { const i = C.ordem.indexOf(k); return i < 0 ? 99 : i; };
const grupo = (k: string) => IT[k]?.grupo ?? k;

/**
 * Monta a casa. `previa` mostra um item como se já estivesse em casa (pra ver antes de comprar): entra marcado e
 * tira da cena o que ele substituiria.
 */
export function montarCasa(c: Casa, casa: number, previa?: string): CenaCasa {
  const lay: Disposicao = c.lay?.[String(nivel(casa))] ?? {}; const gd = new Set(lay.gd ?? []); const ord = lay.ord ?? [];
  const pos = (k: string) => { const i = ord.indexOf(k); return i < 0 ? 1000 + ordemPadrao(k) : i; };
  const tem = new Map<string, boolean>(); // k → quebrado
  for (const m of c.mv) if (IT[m.k] && !tem.has(m.k) && !(previa && grupo(m.k) === grupo(previa))) tem.set(m.k, m.e <= 0);
  if (previa && IT[previa]) tem.set(previa, false);
  const guardados: Guardado[] = []; const cms = comodosDa(casa, c.ref);
  const porComodo = new Map<string, string[]>(cms.map(x => [x.id, []]));
  for (const k of tem.keys()) {
    const A = C.arte[k]; const cm = cms.find(x => x.recebe.includes(IT[k].comodo));
    if (!A) { guardados.push({ k, motivo: C.sem_desenho[k]?.includes('banheiro') ? 'fora' : 'sem_arte' }); continue; }
    if (!cm) { guardados.push({ k, motivo: 'fora' }); continue; }
    if (gd.has(k) && k !== previa) { guardados.push({ k, motivo: 'escolha', comodo: cm.id }); continue; }
    porComodo.get(cm.id)!.push(k);
  }
  const comodos: ComodoMontado[] = cms.map(cm => {
    const ks = porComodo.get(cm.id)!; const F = C.fundos[cm.fundo]; const pecas: Peca[] = [];
    const peca = (k: string, A: { s: string; w: number; h: number; ax: number; ay: number }, x: number, y: number, z: number, camada: Peca['camada'], esp = false): Peca =>
      ({ k, s: A.s, x: Math.round(x), y: Math.round(y), w: A.w, h: A.h, ax: A.ax, ay: A.ay, z, camada, quebrado: !!tem.get(k), previa: k === previa, ...(esp ? { espelho: true } : {}) });
    // parede: ar no alto, armário mais baixo (em cima da bancada); cada um num lugar livre
    const livres = [...F.parede];
    for (const k of ks.filter(k => C.arte[k].lugar === 'parede').sort((a, b) => ordemPadrao(a) - ordemPadrao(b))) {
      const alto = k === 'ar'; const i = livres.findIndex(p => alto ? p.y < 50 : p.y >= 50); const j = i >= 0 ? i : livres.length ? 0 : -1;
      if (j < 0) { guardados.push({ k, motivo: 'sem_espaco', comodo: cm.id }); continue; }
      const p = livres.splice(j, 1)[0]; pecas.push(peca(k, C.arte[k], p.x, p.y, 1, 'parede'));
    }
    // chão: da esquerda pra direita, pulando a porta; o que não couber fica guardado
    const chao = ks.filter(k => C.arte[k].lugar === 'chao').sort((a, b) => pos(a) - pos(b) || ordemPadrao(a) - ordemPadrao(b));
    const sobre = ks.filter(k => C.arte[k].lugar === 'sobre').sort((a, b) => pos(a) - pos(b) || ordemPadrao(a) - ordemPadrao(b));
    const apoios: { p: Peca; cap: number; itens: string[]; usado: number; aceita: Set<string> }[] = [];
    let cx = C.x_min, z = 10; const cad = C.cadeira;
    const largura = (k: string) => C.arte[k].w + (C.arte[k].cadeiras ? 2 * (cad.w - 12) : 0);
    // quando falta espaço, entra primeiro o essencial (cama, geladeira, fogão...); o resto fica guardado
    const cabe = new Set<string>(); let livre = C.x_max - C.x_min - (F.porta ? Math.max(0, Math.min(C.x_max, F.porta[1]) - F.porta[0]) : 0);
    const prio = (k: string) => { const i = C.prioridade.indexOf(k); return i < 0 ? 99 : i; };
    for (const k of [...chao].sort((a, b) => prio(a) - prio(b))) { const w = largura(k) + C.folga; if (w <= livre) { cabe.add(k); livre -= w; } }
    const noChao = (k: string): boolean => {
      const A = C.arte[k]; const lado = A.cadeiras ? cad.w - 12 : 0; const fw = largura(k);
      let x0 = cx; if (F.porta && x0 + fw > F.porta[0] && x0 < F.porta[1]) x0 = F.porta[1];
      if (x0 + fw > C.x_max) return false;
      const p = peca(k, A, x0 + fw / 2 - A.w / 2 + A.ax, C.piso_y, z, 'chao'); pecas.push(p); z += 2;
      if (A.cadeiras) { pecas.push(peca(k, cad, p.x - A.ax - lado + cad.ax + 4, C.piso_y + 6, p.z + 1, 'cadeira')); pecas.push(peca(k, cad, p.x - A.ax + A.w + lado - cad.ax - 4, C.piso_y + 6, p.z + 1, 'cadeira', true)); }
      if (A.apoio) apoios.push({ p, cap: A.apoio, itens: [], usado: 0, aceita: new Set() });
      cx = x0 + fw + C.folga; return true;
    };
    for (const k of chao) if (!cabe.has(k) || !noChao(k)) guardados.push({ k, motivo: 'sem_espaco', comodo: cm.id });
    // em cima: no primeiro apoio que aceita e tem lugar; a TV, o videogame e o abajur podem ficar no chão
    for (const k of sobre) {
      const A = C.arte[k]; let ok = false;
      for (const e of A.em ?? []) { const ap = apoios.find(a => a.p.k === e && a.p.camada === 'chao' && a.itens.length < a.cap && a.usado + A.w <= a.p.w + 6); if (ap) { ap.itens.push(k); ap.usado += A.w + 2; ok = true; break; } }
      if (ok) continue;
      if (A.chao_ok && noChao(k)) continue;
      guardados.push({ k, motivo: A.chao_ok ? 'sem_espaco' : 'sem_apoio', comodo: cm.id });
    }
    for (const ap of apoios) {
      let x = ap.p.x - ap.p.ax + ap.p.w / 2 - (ap.usado - 2) / 2; const topo = ap.p.y - ap.p.ay + 2;
      for (const k of ap.itens) { const A = C.arte[k]; pecas.push(peca(k, A, x + A.ax, topo, ap.p.z + 1, 'sobre')); x += A.w + 2; }
    }
    // tapete: na frente, embaixo do sofá ou no meio
    for (const k of ks.filter(k => C.arte[k].lugar === 'tapete')) { const so = pecas.find(p => p.k === 'sofa'); pecas.push(peca(k, C.arte[k], so ? so.x : C.tam[0] / 2, C.frente_y + 4, 2, 'tapete')); }
    pecas.sort((a, b) => a.z - b.z);
    return { id: cm.id, n: cm.n, fundo: cm.fundo, pecas };
  });
  return { comodos, guardados };
}

/** Móveis de chão de um cômodo na ordem em que o jogador vê (os que couberam e os que não). */
function ordemDoComodo(c: Casa, casa: number, k: string): string[] {
  const M = montarCasa(c, casa); const cm = M.comodos.find(x => x.pecas.some(p => p.k === k)) ?? M.comodos.find(x => M.guardados.some(g => g.k === k && g.comodo === x.id));
  if (!cm) return [];
  const naCena = [...new Set(cm.pecas.filter(p => p.camada === 'chao').sort((a, b) => a.x - b.x).map(p => p.k))];
  return [...naCena, ...M.guardados.filter(g => g.comodo === cm.id && g.motivo === 'sem_espaco' && C.arte[g.k]?.lugar === 'chao').map(g => g.k)];
}
/** Anda com um móvel de chão pra esquerda (-1) ou direita (+1) no cômodo. Devolve se mudou. */
export function moverMovel(c: Casa, casa: number, k: string, dir: -1 | 1): boolean {
  const L = ordemDoComodo(c, casa, k); const i = L.indexOf(k), j = i + dir; if (i < 0 || j < 0 || j >= L.length) return false;
  [L[i], L[j]] = [L[j], L[i]]; const d = disposicao(c, casa); const resto = (d.ord ?? []).filter(x => !L.includes(x) && c.mv.some(m => m.k === x));
  d.ord = [...L, ...resto]; return true;
}
/** Guarda ou volta a mostrar um móvel. Devolve se fica guardado. */
export function alternarGuardado(c: Casa, casa: number, k: string): boolean {
  const d = disposicao(c, casa); const S = new Set((d.gd ?? []).filter(x => c.mv.some(m => m.k === x)));
  const guardou = !S.has(k); if (guardou) S.add(k); else S.delete(k); d.gd = [...S]; return guardou;
}
/** Tira da disposição o que o jogador não tem mais (venda, troca, herança de outra casa). */
export function limparDisposicao(c: Casa): void {
  if (!c.lay) return; const tem = new Set(c.mv.map(m => m.k));
  for (const d of Object.values(c.lay)) { if (d.ord) d.ord = d.ord.filter(k => tem.has(k)); if (d.gd) d.gd = d.gd.filter(k => tem.has(k)); }
}
/** Nível de conforto pra imagem de referência (simples, arrumada, caprichada). */
export const nivelConforto = (cf: number) => C.niveis_conforto.find(n => cf < n.ate) ?? C.niveis_conforto[C.niveis_conforto.length - 1];
