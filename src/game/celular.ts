/**
 * Celular do jogo (lote 05, parte 8): rede social fictícia "Arrecife" e marketplace de usados, tudo offline.
 * Post tem limite por mês e não dá respeito; quem reage e o que comenta sai do laço e da personalidade de cada contato.
 * Puro: sorteio injetado. Dados em data/celular.json.
 */
import D from '../../data/celular.json';

type Rnd = () => number;
export const CEL = D;
export type TemaK = keyof typeof D.temas;
type Tema = { n: string; e: string; legendas: string[]; precisa?: string; laco?: number; apoio?: boolean; oleo?: number };
const TM = D.temas as Record<string, Tema>;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Quem pode ver o post: laço com o jogador e um pouco da personalidade. */
export interface Contato { id: string; n: string; amiz: number; ress: number; intim: number; E: number; A: number; com: string; ex?: boolean }
/** Uma reação ou comentário no post. */
export interface Comentario { id: string; n: string; t: string; tom: 'pos' | 'neg' }
/**
 * Post do jogador guardado no save. `rp` = reação de cada contato (uma por pessoa); `reac` = contagem (saves antigos só têm ela).
 * `id` estável, `livre` quando a legenda foi escrita pelo jogador, `ed` quando foi editada.
 */
export interface Post { m: number; tema: string; t: string; reac: Record<string, number>; com: Comentario[]; vis: number; id?: string; rp?: Record<string, string>; livre?: boolean; ed?: boolean }
/** Situação do jogador que libera temas. */
export interface CtxPost { marcoRecente: boolean; emprego: boolean }
/** O que o post mexe no jogo: humor do jogador, laço com quem comentou, óleo (atenção da polícia). */
export interface EfeitoPost { humor: number; laco: { id: string; amiz: number; ress?: number }[]; oleo: number }

export const tema = (k: string) => TM[k];
/** Temas que fazem sentido agora (conquista precisa de marco recente, trabalho de emprego). */
export const temasLiberados = (c: CtxPost) => Object.keys(TM).filter(k => !TM[k].precisa || (TM[k].precisa === 'marco' ? c.marcoRecente : c.emprego));
/** Quantos posts ainda cabem esse mês. `feitos` = quantos já saíram no mês (apagar um post não devolve a vaga). */
export const postsRestantes = (posts: Post[], mes: number, feitos = 0) => Math.max(0, D.rede.max_posts_mes - Math.max(feitos, posts.filter(p => p.m === mes).length));
export const LEGENDA_MAX = D.rede.legenda_max;
/**
 * Legenda livre do jogador: só texto, sem caracteres de controle, no máximo 500 caracteres, sem linhas em branco demais.
 * Vazia vira null (o jogo usa uma legenda pronta). A tela sempre mostra como texto, nunca como HTML.
 */
export function limparLegenda(t: unknown): string | null {
  if (typeof t !== 'string') return null;
  const x = t.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if (!x) return null; const cs = [...x]; return cs.length > LEGENDA_MAX ? cs.slice(0, LEGENDA_MAX).join('').trim() : x;
}
/** Garante id estável nos posts (saves antigos não têm). */
export function idsPosts(posts: Post[]): void { const usados = new Set(posts.map(p => p.id).filter(Boolean)); let n = 0; for (const p of posts) if (!p.id) { let id: string; do id = `p${p.m}_${n++}`; while (usados.has(id)); p.id = id; usados.add(id); } }
/** Edita a legenda do próprio post. Não mexe em reações nem comentários. */
export function editarPost(posts: Post[], id: string, texto: unknown): boolean { const p = posts.find(x => x.id === id); const t = limparLegenda(texto); if (!p || !t) return false; if (t !== p.t) { p.t = t; p.ed = true; p.livre = true; } return true; }
/** Apaga o próprio post. */
export function apagarPost(posts: Post[], id: string): boolean { const i = posts.findIndex(x => x.id === id); if (i < 0) return false; posts.splice(i, 1); return true; }

/**
 * Quem reage e como. Gente próxima e extrovertida reage mais; quem tem mágoa pode ignorar ou alfinetar;
 * desabafo puxa apoio dos íntimos; ostentação divide opinião.
 */
export function reagir(temaK: string, contatos: Contato[], rnd: Rnd = Math.random): { reac: Record<string, number>; rp: Record<string, string>; com: Comentario[]; vis: number } {
  const T = TM[temaK]; const reac: Record<string, number> = {}; const rp: Record<string, string> = {}; const com: Comentario[] = []; let vis = 0; const C = D.comentarios as Record<string, string[]>; const S = D.estilo as Record<string, string>;
  for (const c of contatos.slice(0, D.rede.max_contatos)) {
    const ve = 0.45 + c.amiz / 180 + (c.E - 50) / 250; if (rnd() > ve) continue; vis++;
    const magoa = c.ress >= 35 || (c.ex && c.ress >= 15);
    const pReac = cl(0.3 + c.amiz / 150 + c.intim / 300 + (c.A - 50) / 300 - c.ress / 120, 0.02, 0.95); if (rnd() > pReac && !magoa) continue;
    let r: string;
    if (magoa) r = rnd() < 0.5 ? 'grr' : '';
    else if (T.apoio) r = c.intim >= 30 ? 'forca' : rnd() < 0.5 ? 'triste' : 'forca';
    else if (temaK === 'ostentacao') r = c.A < 40 && rnd() < 0.4 ? 'haha' : 'curtir';
    else r = c.intim >= 40 || c.amiz >= 70 ? 'amei' : rnd() < 0.15 && c.com === 'brincalhão' ? 'haha' : 'curtir';
    if (r && !rp[c.id]) { reac[r] = (reac[r] ?? 0) + 1; rp[c.id] = r; }
    const pCom = (magoa ? 0.35 : 0.08 + c.intim / 250 + (c.E - 50) / 300 + (T.apoio ? 0.15 : 0)); if (rnd() > pCom || com.length >= 6) continue;
    const L = magoa ? C.neg : T.apoio ? C.apoio : temaK === 'familia' ? C.familia : temaK === 'festa' ? C.festa : temaK === 'ostentacao' ? (c.A < 45 ? C.neg : C.ostentacao) : C.pos;
    const tom: Comentario['tom'] = L === C.neg ? 'neg' : 'pos'; com.push({ id: c.id, n: c.n, t: `${S[c.com] ?? ''}${pick(L, rnd)}`, tom });
  }
  return { reac, rp, com, vis };
}

/** Efeito de um post: humor com retorno menor a cada post do mês, laço com quem comentou e óleo na ostentação. */
export function efeitoPost(p: Post, postsNoMes: number, noCrime: boolean): EfeitoPost {
  const T = TM[p.tema]; const R = D.rede; const n = Object.values(p.reac).reduce((a, b) => a + b, 0);
  const neg = (p.reac.grr ?? 0) + p.com.filter(c => c.tom === 'neg').length;
  const k = postsNoMes > 1 ? R.retorno_post_extra : 1;
  const humor = Math.round(cl(n * R.humor_por_reacao - neg * 0.6, -R.humor_max, R.humor_max) * k);
  const laco = p.com.map(c => c.tom === 'pos' ? { id: c.id, amiz: T?.laco ?? (T?.apoio ? 2 : 1) } : { id: c.id, amiz: -1, ress: 1 });
  return { humor, laco, oleo: noCrime ? T?.oleo ?? 0 : 0 };
}

/** Publica: cria o post (com legenda escolhida ou sorteada) e guarda só os mais recentes. */
export function publicar(posts: Post[], mes: number, temaK: string, contatos: Contato[], legenda: string | null, rnd: Rnd = Math.random, feitos = 0, livre = false): Post | null {
  if (!TM[temaK] || postsRestantes(posts, mes, feitos) <= 0) return null;
  const leg = livre ? limparLegenda(legenda) : legenda; idsPosts(posts);
  const r = reagir(temaK, contatos, rnd); const p: Post = { m: mes, tema: temaK, t: leg ?? pick(TM[temaK].legendas, rnd), ...r };
  if (livre && leg) p.livre = true; let n = 0; while (posts.some(x => x.id === `p${mes}_${n}`)) n++; p.id = `p${mes}_${n}`;
  posts.unshift(p); if (posts.length > D.rede.max_posts_guardados) posts.length = D.rede.max_posts_guardados; return p;
}

/** Curtidas que um post de NPC (das novidades) mostra: fixo pelo texto, sem sorteio. */
export function curtidasNpc(t: string, m: number): number { let h = m * 31; for (const ch of t) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return 3 + (h % 60); }
/** Chave estável de um post de NPC (mês + texto), pra guardar a reação do jogador. */
export function chaveNpc(t: string, m: number): string { let h = 5381; for (const ch of t) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return `${m}:${h.toString(36)}`; }
/**
 * Reações de um post de NPC: as dos outros (fixas pelo texto, divididas pelos pesos) mais a do jogador, se tiver.
 * Uma reação por pessoa: trocar tira a antiga, tocar de novo na mesma remove.
 */
export function reacoesNpc(t: string, m: number, minha?: string, emoji = ''): Record<string, number> {
  const RP = D.reacoes_npc_peso as unknown as { pos: Record<string, number>; triste: Record<string, number>; tom_triste: string[] };
  const tot = curtidasNpc(t, m); const W = RP.tom_triste.includes(emoji) ? RP.triste : RP.pos; const ks = Object.keys(W); const soma = ks.reduce((a, k) => a + W[k], 0);
  let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out: Record<string, number> = {}; let resto = tot;
  for (const k of ks.slice(1)) { const n = Math.floor(tot * W[k] / soma * (((h >>> (ks.indexOf(k) * 3)) % 7) / 7 + 0.4)); out[k] = Math.min(resto, n); resto -= out[k]; }
  out[ks[0]] = resto; if (minha && out[minha] !== undefined) out[minha]++; return out;
}
/** Troca a reação do jogador: mesma reação remove, outra substitui. Devolve a nova (ou undefined). */
export function trocarReacao(atual: string | undefined, nova: string): string | undefined { return atual === nova ? undefined : (D.reacoes as Record<string, string>)[nova] ? nova : atual; }

/** Anúncio de usado no marketplace. */
export interface Anuncio { id: string; k: string; q: number; e: number; pct: number }
/** Gerador fixo por mês (a tela pode redesenhar à vontade sem mudar os anúncios nem gastar sorteio do jogo). */
function rndMes(mes: number): Rnd { let sd = (mes * 2654435761) >>> 0; return () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Anúncios de usados do mês, dentre os itens da casa. */
export function anunciosDoMes(mes: number, itens: string[]): Anuncio[] {
  const r = rndMes(mes); const U = D.usados; const out: Anuncio[] = []; const usados = new Set<string>();
  for (let i = 0; i < U.ofertas_mes * 3 && out.length < U.ofertas_mes; i++) {
    const k = itens[Math.floor(r() * itens.length)]; if (usados.has(k)) continue; usados.add(k);
    const q = r() < 0.15 ? 3 : r() < 0.45 ? 2 : 1;
    out.push({ id: `${mes}:${k}`, k, q, e: Math.round(U.estado[0] + r() * (U.estado[1] - U.estado[0])), pct: Math.round((U.desconto[0] + r() * (U.desconto[1] - U.desconto[0])) * 100) / 100 });
  }
  return out;
}
