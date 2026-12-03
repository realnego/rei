// Celular (lote 05, parte 8): rede social com limite por mês, sem respeito, reação pelo laço e pela personalidade;
// marketplace com anúncios fixos por mês.
import { describe, it, expect } from 'vitest';
import { reagir, publicar, efeitoPost, postsRestantes, temasLiberados, anunciosDoMes, curtidasNpc, CEL, limparLegenda, editarPost, apagarPost, idsPosts, reacoesNpc, trocarReacao, chaveNpc, LEGENDA_MAX, type Contato, type Post } from '../../src/game/celular';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gente = (n: number, o: Partial<Contato> = {}): Contato[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, n: `Pessoa ${i}`, amiz: 60, ress: 0, intim: 30, E: 55, A: 60, com: 'direto', ...o }));
const total = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);

describe('Rede social', () => {
  it('amigo próximo reage mais que conhecido distante', () => {
    let perto = 0, longe = 0; for (let i = 0; i < 40; i++) { perto += total(reagir('rotina', gente(20, { amiz: 90, intim: 60 }), semente(i)).reac); longe += total(reagir('rotina', gente(20, { amiz: 15, intim: 0, E: 30 }), semente(i)).reac); }
    expect(perto).toBeGreaterThan(longe * 2);
  });
  it('quem tem mágoa não manda amor e às vezes alfineta', () => {
    let amor = 0, neg = 0; for (let i = 0; i < 40; i++) { const r = reagir('festa', gente(10, { ress: 60, amiz: 30 }), semente(i)); amor += r.reac.amei ?? 0; neg += (r.reac.grr ?? 0) + r.com.filter(c => c.tom === 'neg').length; }
    expect(amor).toBe(0); expect(neg).toBeGreaterThan(0);
  });
  it('desabafo puxa apoio, não curtida', () => {
    const r = reagir('desabafo', gente(30, { intim: 50, amiz: 80 }), semente(3)); expect(r.reac.forca ?? 0).toBeGreaterThan(r.reac.curtir ?? 0); expect(r.com.every(c => c.tom === 'pos')).toBe(true);
  });
  it('limite de posts por mês e nada de respeito no efeito', () => {
    const P: Post[] = []; const C = gente(15); for (let i = 0; i < 5; i++) publicar(P, 7, 'rotina', C, null, semente(i));
    expect(P.filter(p => p.m === 7)).toHaveLength(CEL.rede.max_posts_mes); expect(postsRestantes(P, 7)).toBe(0); expect(postsRestantes(P, 8)).toBe(CEL.rede.max_posts_mes);
    const fx = efeitoPost(P[0], 1, false); expect(Object.keys(fx).sort()).toEqual(['humor', 'laco', 'oleo']); expect(Math.abs(fx.humor)).toBeLessThanOrEqual(CEL.rede.humor_max);
  });
  it('segundo post do mês rende menos e ostentação de quem tá no crime chama atenção', () => {
    const p: Post = { m: 1, tema: 'ostentacao', t: 'x', reac: { curtir: 20 }, com: [], vis: 20 };
    expect(efeitoPost(p, 2, false).humor).toBeLessThan(efeitoPost(p, 1, false).humor); expect(efeitoPost(p, 1, true).oleo).toBeGreaterThan(0); expect(efeitoPost(p, 1, false).oleo).toBe(0);
  });
  it('conquista só aparece com marco recente e trabalho só com emprego', () => {
    expect(temasLiberados({ marcoRecente: false, emprego: false })).not.toContain('conquista'); expect(temasLiberados({ marcoRecente: true, emprego: true })).toEqual(expect.arrayContaining(['conquista', 'trabalho']));
  });
  it('posts guardados não passam do teto', () => {
    const P: Post[] = []; for (let m = 0; m < 300; m++) publicar(P, m, 'rotina', gente(5), null, semente(m)); expect(P.length).toBe(CEL.rede.max_posts_guardados);
  });
});

describe('Marketplace e posts dos outros', () => {
  it('anúncios são os mesmos no mesmo mês e mudam no outro, sem item repetido', () => {
    const it = ['cama', 'tv', 'sofa', 'geladeira', 'fogao', 'micro', 'ar']; const a = anunciosDoMes(12, it), b = anunciosDoMes(12, it), c = anunciosDoMes(13, it);
    expect(a).toEqual(b); expect(a).not.toEqual(c); expect(new Set(a.map(x => x.k)).size).toBe(a.length);
    for (const x of a) { expect(x.pct).toBeGreaterThanOrEqual(CEL.usados.desconto[0]); expect(x.pct).toBeLessThanOrEqual(CEL.usados.desconto[1]); }
  });
  it('curtidas de post de NPC são fixas pelo texto', () => { expect(curtidasNpc('Bia passou no vestibular', 40)).toBe(curtidasNpc('Bia passou no vestibular', 40)); });
});

describe('Arrecife (lote 07): legenda livre, editar, apagar, uma reação por pessoa', () => {
  it('legenda livre: só texto, sem controle, no máximo 500 letras; vazia vira null', () => {
    expect(limparLegenda('  oi\u0000 <b>Recife</b>\n\n\n\nboa  ')).toBe('oi <b>Recife</b>\n\nboa');
    expect(limparLegenda('   ')).toBeNull(); expect(limparLegenda(42)).toBeNull();
    expect([...limparLegenda('é'.repeat(900))!].length).toBe(LEGENDA_MAX); expect(LEGENDA_MAX).toBe(500);
  });
  it('post com legenda livre guarda o texto do jogador; sem legenda usa uma pronta', () => {
    const P: Post[] = []; const a = publicar(P, 10, 'rotina', gente(5), 'Tapioca no domingo', semente(1), 0, true)!;
    expect(a.t).toBe('Tapioca no domingo'); expect(a.livre).toBe(true); expect(a.id).toBe('p10_0');
    const b = publicar(P, 10, 'rotina', gente(5), null, semente(2))!; expect(CEL.temas.rotina.legendas).toContain(b.t); expect(b.id).toBe('p10_1');
  });
  it('apagar não devolve a vaga do mês', () => {
    const P: Post[] = []; for (let i = 0; i < CEL.rede.max_posts_mes; i++) publicar(P, 3, 'rotina', gente(3), null, semente(i));
    expect(apagarPost(P, P[0].id!)).toBe(true); expect(postsRestantes(P, 3, CEL.rede.max_posts_mes)).toBe(0);
    expect(publicar(P, 3, 'rotina', gente(3), null, semente(9), CEL.rede.max_posts_mes)).toBeNull();
  });
  it('editar troca só a legenda e marca editado; vazio não apaga o texto', () => {
    const P: Post[] = []; const p = publicar(P, 1, 'familia', gente(8, { amiz: 90, intim: 60 }), null, semente(3))!; const r = JSON.stringify(p.reac);
    expect(editarPost(P, p.id!, 'Almoço de domingo na casa de vó')).toBe(true); expect(p.t).toBe('Almoço de domingo na casa de vó'); expect(p.ed).toBe(true); expect(JSON.stringify(p.reac)).toBe(r);
    expect(editarPost(P, p.id!, '   ')).toBe(false); expect(p.t).toBe('Almoço de domingo na casa de vó');
  });
  it('save antigo sem id ganha id estável e único', () => {
    const P = [{ m: 5, tema: 'rotina', t: 'a', reac: {}, com: [], vis: 0 }, { m: 5, tema: 'rotina', t: 'b', reac: {}, com: [], vis: 0 }] as Post[];
    idsPosts(P); const ids = P.map(p => p.id); expect(new Set(ids).size).toBe(2); idsPosts(P); expect(P.map(p => p.id)).toEqual(ids);
  });
  it('cada contato reage no máximo uma vez e a contagem bate com quem reagiu', () => {
    for (let sd = 0; sd < 30; sd++) { const r = reagir('festa', gente(25, { amiz: 80, intim: 50 }), semente(sd));
      expect(total(r.reac)).toBe(Object.keys(r.rp).length); for (const v of Object.values(r.rp)) expect(Object.keys(CEL.reacoes)).toContain(v); }
  });
  it('reação do jogador em post de NPC: uma só, troca e tira', () => {
    let m = trocarReacao(undefined, 'amei'); expect(m).toBe('amei');
    m = trocarReacao(m, 'forca'); expect(m).toBe('forca'); m = trocarReacao(m, 'forca'); expect(m).toBeUndefined();
    expect(trocarReacao('curtir', 'inventada')).toBe('curtir');
    const base = reacoesNpc('Bia passou no vestibular', 40), com = reacoesNpc('Bia passou no vestibular', 40, 'amei');
    expect(total(com)).toBe(total(base) + 1); expect(com.amei).toBe(base.amei + 1); expect(total(base)).toBe(curtidasNpc('Bia passou no vestibular', 40));
    expect(chaveNpc('x', 3)).toBe(chaveNpc('x', 3)); expect(chaveNpc('x', 3)).not.toBe(chaveNpc('y', 3));
  });
  it('notícia triste não recebe haha', () => { const r = reacoesNpc('perdeu o emprego', 12, undefined, '📉'); expect(r.haha).toBe(0); expect(r.forca + r.triste).toBeGreaterThan(0); });
});
