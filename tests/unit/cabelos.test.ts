/**
 * Lote 03 — cabelos: genética (herdado x adquirido), cores com 7 tons, crescimento, envelhecimento,
 * calvície, serviços de barbearia/salão e o cabelo no motor novo.
 */
import { describe, it, expect } from 'vitest';
import { CORES_CABELO, CORTES, SALOES, genesDe, herdar, estiloInicial, cabeloVisivel, cabeloDe, cabeloInicialDe, comprimentoAtual, corteVisivel, crescer, calvicie, fracaoBranca, aplicarServico, precoServico, precisaDescolorir, opcoesServico, type Genes, type Textura } from '../../src/game/cabelo';
import { visualDe } from '../../src/arte/v2/traduzir';
import { tingir, type Raw } from '../../src/arte/v2/imagem';
import MANIFESTO from '../../assets/personagens2/manifesto.json';
import type { Manifesto } from '../../src/arte/v2/regras';

const M = MANIFESTO as unknown as Manifesto;
const HAIR = Object.keys(M.itens).filter(id => M.itens[id].slot === 'cabelo').sort();
const G = (o: Partial<Genes> = {}): Genes => ({ tex: 'liso', cor: 'castanho_medio', calv: 0, dens: 1, fio: 'medio', linha: 'reta', ...o });
const opc = { cabelo: (f: Record<string, unknown>, q: Parameters<NonNullable<Parameters<typeof visualDe>[2]>['cabelo']>[1]) => cabeloDe({ ...q, sk: (f.sk as number) ?? 2, hc: f.hc as number, genes: f.cg as Genes, estilo: f.cab as never }) };

describe('arte e dados', () => {
  it('os 32 cortes do lote estão no manifesto e têm descrição de textura e comprimento', () => {
    expect(HAIR.length).toBe(32); for (const id of HAIR) { expect(CORTES[id], id).toBeTruthy(); expect(M.itens[id].sexo).toBe('*'); }
  });
  it('17 cores, cada uma com 7 tons do escuro ao claro', () => {
    expect(Object.keys(CORES_CABELO).length).toBe(17);
    const L = (h: string) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
    for (const c of Object.values(CORES_CABELO)) { expect(c.tons.length).toBe(7); for (let i = 1; i < 7; i++) expect(L(c.tons[i])).toBeGreaterThan(L(c.tons[i - 1])); }
  });
  it('tinta por degraus: cada cinza da arte vira exatamente o tom correspondente (loiro mantém sombra e mecha)', () => {
    const cz = [30, 60, 90, 126, 160, 196, 230], img: Raw = { w: 7, h: 1, d: new Uint8ClampedArray(cz.flatMap(v => [v, v, v, 255])) };
    const t = tingir(img, CORES_CABELO.loiro_dourado.tons, null, 255, false, cz);
    for (let i = 0; i < 7; i++) expect('#' + [...t.d.slice(i * 4, i * 4 + 3)].map(x => x.toString(16).padStart(2, '0')).join('')).toBe(CORES_CABELO.loiro_dourado.tons[i]);
  });
});

describe('genética', () => {
  it('genes fixos por pessoa; cor natural antiga (hc) é mantida', () => {
    expect(genesDe('ana', 2, 0)).toEqual(genesDe('ana', 2, 0)); expect(genesDe('ana', 2, 0).cor).toBe('preto'); expect(genesDe('ana', 2, 7).cor).toBe('ruivo');
  });
  it('textura não é presa à pele: toda textura aparece em todo tom de pele', () => {
    for (let sk = 0; sk <= 5; sk++) { const vistos = new Set<Textura>(); for (let k = 0; k < 600; k++) vistos.add(genesDe('p' + sk + '_' + k, sk).tex); expect([...vistos].sort()).toEqual(['cacheado', 'crespo', 'liso', 'ondulado']); }
  });
  it('filho herda a cor natural, não a tinta: pai castanho que descoloriu não passa platinado', () => {
    const pai = G({ cor: 'castanho_escuro' }), mae = G({ cor: 'preto' }), e = aplicarServico({ corte: 'cabelo_side_part', meses: 0 }, pai, 'descolorir');
    expect(e.tinta).toBe('loiro_platinado');
    for (let k = 0; k < 200; k++) expect(herdar(pai, mae, 'f' + k).cor).not.toBe('loiro_platinado');
  });
  it('filhos de liso com crespo variam (não é uma regra fixa)', () => {
    const t = new Set<string>(); for (let k = 0; k < 300; k++) t.add(herdar(G({ tex: 'liso' }), G({ tex: 'crespo' }), 'x' + k).tex); expect(t.size).toBeGreaterThanOrEqual(3);
  });
});

describe('estilo, crescimento e envelhecimento', () => {
  it('estilo inicial respeita a textura (sem química) e gênero só pesa', () => {
    let outro = 0; for (let k = 0; k < 300; k++) { const g = genesDe('s' + k, k % 6), e = estiloInicial(g, 'm', 30, 's' + k); if (e.corte && !CORTES[e.corte].trancado) expect(CORTES[e.corte].tex).toContain(g.tex); if (e.corte && CORTES[e.corte].pref === 'f') outro++; }
    expect(outro).toBeGreaterThan(0);
  });
  it('cabelo cresce mês a mês; manutenção segura o corte', () => {
    let e = { corte: 'cabelo_raspado', meses: 0 }; for (let m = 0; m < 3; m++) e = crescer(e); expect(comprimentoAtual(e)).toBe('curto');
    let k = { corte: 'cabelo_raspado', meses: 0, manut: true }; for (let m = 0; m < 12; m++) k = crescer(k); expect(comprimentoAtual(k)).toBe('raspado');
  });
  it('crescer não muda a textura e, sem arte do comprimento, o corte fica', () => {
    const g = G({ tex: 'crespo' }), v = corteVisivel(g, { corte: 'cabelo_crespo_curto', meses: 9 }, 'm', 'a', HAIR); expect(v && CORTES[v].tex).toContain('crespo');
    expect(corteVisivel(G({ tex: 'cacheado' }), { corte: 'cabelo_cacheado_longo', meses: 50 }, 'f', 'a', HAIR)).toBe('cabelo_cacheado_longo');
  });
  it('fios brancos aparecem aos poucos e a tinta cobre', () => {
    expect(fracaoBranca('z', 25)).toBe(0); expect(fracaoBranca('z', 90)).toBe(1);
    const a = cabeloVisivel(G(), { corte: 'cabelo_side_part', meses: 0 }, 'm', 90, 'z'), b = cabeloVisivel(G(), { corte: 'cabelo_side_part', meses: 0, tinta: 'preto' }, 'm', 90, 'z');
    expect(a.tons).toEqual(CORES_CABELO.branco.tons); expect(b.tons).toEqual(CORES_CABELO.preto.tons);
  });
  it('nem todo idoso fica careca; calvície só pra quem tem tendência', () => {
    let careca = 0; for (let k = 0; k < 400; k++) if (calvicie(genesDe('v' + k, k % 6), 'm', 80) === 3) careca++;
    expect(careca / 400).toBeLessThan(0.35); expect(calvicie(G({ calv: 0.2 }), 'm', 90)).toBe(0); expect(calvicie(G({ calv: 0.99 }), 'm', 80)).toBeGreaterThanOrEqual(2);
  });
});

describe('barbearia e salão', () => {
  it('cada lugar tem preço e serviço próprios', () => {
    const p = SALOES.map(s => precoServico(s, 'corte')); expect(new Set(p).size).toBeGreaterThan(1);
    expect(SALOES.find(s => s.id === 'trancista')!.servicos).toContain('trancas');
  });
  it('pintar claro em cabelo escuro soma a descoloração; voltar ao natural tira tinta e química', () => {
    const g = G({ cor: 'preto' }), S = SALOES.find(s => s.servicos.includes('pintar'))!;
    expect(precisaDescolorir(g, 'loiro_claro')).toBe(true); expect(precoServico(S, 'pintar', g, 'loiro_claro')).toBeGreaterThan(precoServico(S, 'pintar', g, 'castanho_escuro'));
    const e = aplicarServico(aplicarServico({ corte: 'cabelo_side_part', meses: 0 }, g, 'pintar', 'azul'), g, 'alisar'); expect(e.tinta).toBe('azul');
    expect(aplicarServico(e, g, 'natural').tinta).toBeUndefined();
  });
  it('corte só oferece o que serve na textura; trança serve em todo mundo; alisar abre os lisos', () => {
    const g = G({ tex: 'crespo' }), e = { corte: 'cabelo_crespo_curto', meses: 0 };
    expect(opcoesServico('corte', g, e, HAIR)).not.toContain('cabelo_liso_longo_central');
    expect(opcoesServico('trancas', g, e, HAIR)).toContain('cabelo_box_braids');
    expect(opcoesServico('corte', g, aplicarServico(e, g, 'alisar'), HAIR)).toContain('cabelo_liso_longo_central');
  });
});

describe('no motor novo', () => {
  it('quem não tem cabelo gravado ganha o mesmo que ganharia depois de gravar (save não muda o visual)', () => {
    for (let k = 0; k < 40; k++) {
      const f: Record<string, unknown> = { g: k % 2 ? 'f' : 'm', sk: k % 6, hc: k % 5, n: 'npc' + k };
      let pedido: Parameters<typeof cabeloInicialDe>[0] | null = null;
      const v1 = visualDe(M, f, { cabelo: (ff, q) => { pedido = { ...q, sk: (ff.sk as number) ?? 2, hc: ff.hc as number }; return cabeloDe(pedido); } })!;
      const { g, e } = cabeloInicialDe(pedido!);
      const v2 = visualDe(M, { ...f, cg: g, cab: e }, opc)!;
      expect(v2.itens.cabelo).toBe(v1.itens.cabelo); expect(v2.rampas).toEqual(v1.rampas); expect(v2.itens.olhos).toBe(v1.itens.olhos);
    }
  });
  it('NPCs variados: muitos cortes e todas as texturas aparecem', () => {
    const cortes = new Set<string>(); for (let k = 0; k < 300; k++) { const v = visualDe(M, { g: k % 2 ? 'f' : 'm', sk: k % 6, hc: k % 5, n: 'p' + k }, opc)!; if (v.itens.cabelo) cortes.add(v.itens.cabelo); }
    expect(cortes.size).toBeGreaterThanOrEqual(20); const tex = new Set([...cortes].flatMap(id => CORTES[id].tex)); expect(tex.size).toBe(4);
  });
  it('tinta muda o cabelo mas a sobrancelha fica natural; careca antigo continua sem cabelo', () => {
    const g = G({ cor: 'preto' }), v = visualDe(M, { g: 'm', sk: 3, cg: g, cab: { corte: 'cabelo_side_part', meses: 0, tinta: 'azul' } }, opc)!;
    expect(v.itens.cabelo).toBe('cabelo_side_part'); expect(v.rampas['cabelo_side_part:cabelo']).toEqual(CORES_CABELO.azul.tons); expect(v.rampas.cabelo[3]).toBe(CORES_CABELO.preto.tons[3]);
    const r = cabeloInicialDe({ sexo: 'm', idade: 50, sem: 's', antigo: 'careca', disponiveis: HAIR, equivale: () => [], sk: 2 }); expect(r.e.corte).toBeNull();
  });
});
