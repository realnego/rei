/**
 * Guarda-roupa dos lotes 02A/02B: catálogo novo ligado ao motor v2, joias (material, revenda,
 * patrimônio), lojas especializadas, conjuntos, provador e estilo pessoal dos NPCs.
 */
import { describe, it, expect } from 'vitest';
import { ITENS, item, guardar, vestir, visualDe as roupaVisual, valorRevenda, patrimonioJoias, desgastar, salvarConjunto, aplicarConjunto, apagarConjunto, provar, materialDe, ehJoia, PALETA, type GuardaRoupa } from '../../src/game/equipamento';
import { LOJAS, estoqueDoMes, vende, precoNaLoja, estadoNaLoja, lojaPorId, CONJUNTOS } from '../../src/game/lojas';
import { ESTILOS, estiloDe, estiloAtualizado, pesosEstilo } from '../../src/game/estilo';
import { visualDe } from '../../src/arte/v2/traduzir';
import MANIFESTO from '../../assets/personagens2/manifesto.json';
import { planejar, type Manifesto } from '../../src/arte/v2/regras';
import { tingir, rampaDeCor, type Raw } from '../../src/arte/v2/imagem';

const M = MANIFESTO as unknown as Manifesto;
const vazio = (): GuardaRoupa => ({ tem: [], veste: {} });
const ter = (...ids: string[]) => ids.reduce((g, id) => vestir(guardar(g, id), id), vazio());

describe('catálogo novo', () => {
  it('toda peça do catálogo novo aponta pra itens que existem no manifesto', () => {
    for (const i of ITENS.filter(x => x.v2)) for (const id of Object.values(i.v2!)) expect(M.itens[id], `${i.id} → ${id}`).toBeTruthy();
  });
  it('só as 5 marcas fictícias (ou sem marca)', () => {
    for (const i of ITENS) expect(['sem', 'mike', 'ciclone', 'semway', 'kebrada', 'mangue']).toContain(i.marca);
  });
  it('tingível tem cor padrão da paleta; joia e metal não são tingíveis', () => {
    for (const i of ITENS.filter(x => x.v2)) { if (i.joia) expect(i.tintavel).toBeFalsy(); if (i.tintavel) expect(i.cor).toMatch(/^#/); }
    expect(PALETA.length).toBeGreaterThanOrEqual(16);
  });
});

describe('joias', () => {
  const ouro = ITENS.find(i => i.joia && i.material === 'ouro')!, bij = ITENS.find(i => i.joia && i.material === 'bijuteria')!;
  it('ouro revende por uma fração maior que bijuteria', () => {
    expect(valorRevenda(ouro) / ouro.preco).toBeGreaterThan(valorRevenda(bij) / bij.preco);
  });
  it('estado gasto baixa a revenda', () => { expect(valorRevenda(ouro, 50)).toBeLessThan(valorRevenda(ouro, 100)); });
  it('joia guardada entra no patrimônio; roupa não', () => {
    const g = ter(ouro.id, 'u_camiseta_larga');
    expect(patrimonioJoias(g)).toBe(valorRevenda(ouro));
  });
  it('joia antiga (sem material) é reconhecida pelo nome', () => {
    const velha = ITENS.find(i => !i.v2 && i.slot === 'pescoco' && /ouro/i.test(i.nome));
    if (velha) { expect(ehJoia(velha)).toBe(true); expect(materialDe(velha)).toMatch(/ouro|bijuteria/); }
  });
  it('desgaste: roupa gasta mais que joia, e nunca abaixo do mínimo', () => {
    let g = ter(ouro.id, 'u_camiseta_larga'); for (let k = 0; k < 200; k++) g = desgastar(g);
    expect(g.estado![ouro.id]).toBeGreaterThan(g.estado!['u_camiseta_larga']);
    expect(g.estado!['u_camiseta_larga']).toBeGreaterThanOrEqual(15);
  });
});

describe('lojas', () => {
  it('10 lojas, todas com estoque fixo por mês', () => {
    expect(LOJAS.length).toBe(10);
    for (const l of LOJAS) expect(estoqueDoMes(l, ITENS, 7).map(i => i.id)).toEqual(estoqueDoMes(l, ITENS, 7).map(i => i.id));
  });
  it('o estoque muda de um mês pro outro em quem tem mais peça que vitrine', () => {
    const l = lojaPorId('popular')!; expect(estoqueDoMes(l, ITENS, 1).map(i => i.id)).not.toEqual(estoqueDoMes(l, ITENS, 2).map(i => i.id));
  });
  it('joalheria só vende ouro e prata; acessórios não vendem ouro', () => {
    for (const i of ITENS.filter(i => vende(lojaPorId('joalheria')!, i))) expect(['ouro', 'prata']).toContain(materialDe(i));
    for (const i of ITENS.filter(i => vende(lojaPorId('acessorios')!, i))) expect(materialDe(i)).not.toBe('ouro');
  });
  it('peça de um corpo só não aparece pro outro', () => {
    const crop = ITENS.find(i => i.sexo === 'f')!; const l = LOJAS.find(x => vende(x, crop))!;
    expect(vende(l, crop, 'm')).toBe(false); expect(vende(l, crop, 'f')).toBe(true);
  });
  it('brechó: peça usada, mais barata, estado fixo no mês', () => {
    const b = lojaPorId('brecho')!, i = estoqueDoMes(b, ITENS, 3)[0];
    expect(precoNaLoja(b, i)).toBeLessThan(i.preco); const e = estadoNaLoja(b, i, 3);
    expect(e).toBeGreaterThanOrEqual(45); expect(e).toBeLessThanOrEqual(85); expect(estadoNaLoja(b, i, 3)).toBe(e);
    expect(estadoNaLoja(lojaPorId('popular')!, i, 3)).toBe(100);
  });
  it('toda peça do catálogo é vendida por pelo menos uma loja', () => {
    const orfas = ITENS.filter(i => !LOJAS.some(l => vende(l, i))).map(i => i.id); expect(orfas).toEqual([]);
  });
});

describe('conjuntos e provador', () => {
  it('trocar de conjunto não duplica, não cria nem apaga peça', () => {
    let g = ter('u_camiseta_larga', 'u_corrente_fina_ouro'); g = salvarConjunto(g, CONJUNTOS[0]);
    g = vestir(guardar(g, 'u_polo_piquet'), 'u_polo_piquet'); g = salvarConjunto(g, CONJUNTOS[1]);
    const tem = [...g.tem]; const r = aplicarConjunto(g, CONJUNTOS[0]);
    expect(r.g.tem).toEqual(tem); expect(r.g.veste.camisa).toBe('u_camiseta_larga'); expect(r.faltando).toEqual([]);
    expect(new Set(r.g.tem).size).toBe(r.g.tem.length);
  });
  it('conjunto com peça vendida veste só o que sobrou', () => {
    let g = ter('u_camiseta_larga'); g = salvarConjunto(g, 'Sair'); g = { ...g, tem: [] };
    const r = aplicarConjunto(g, 'Sair'); expect(r.g.veste.camisa).toBeUndefined(); expect(r.faltando).toEqual(['u_camiseta_larga']);
    expect(apagarConjunto(g, 'Sair').conjuntos?.Sair).toBeUndefined();
  });
  it('provar não muda o guarda-roupa de verdade e aplica a cor só em peça tingível', () => {
    const g = ter('u_camiseta_larga'), antes = JSON.stringify(g);
    const t = provar(g, [{ id: 'u_polo_piquet', cor: PALETA[3] }, { id: 'u_corrente_fina_ouro', cor: PALETA[3] }]);
    expect(JSON.stringify(g)).toBe(antes);
    expect(t.veste.camisa).toBe('u_polo_piquet'); expect(t.cores!['u_polo_piquet']).toBe(PALETA[3]); expect(t.cores!['u_corrente_fina_ouro']).toBeUndefined();
  });
});

describe('motor novo veste a peça escolhida', () => {
  it('v2_<lugar> põe exatamente a peça, com a cor da paleta', () => {
    const g = { ...ter('u_polo_piquet', 'u_corrente_fina_ouro'), cores: { u_polo_piquet: PALETA[5] } };
    for (const sx of ['m', 'f']) {
      const v = visualDe(M, { g: sx, sk: 2, roupa: roupaVisual(g) })!;
      expect(v.itens.roupa_cima).toBe(item('u_polo_piquet')!.v2!['*']);
      expect(v.itens.corrente).toBe('corrente_fina_ouro');
      expect(v.rampas[`${v.itens.roupa_cima}:roupa`]).toBeTruthy();
    }
  });
  it('na cadeia vale o uniforme, não a peça escolhida', () => {
    const v = visualDe(M, { g: 'm', sk: 2, acc: ['stripes'], roupa: roupaVisual(ter('u_polo_piquet')) })!;
    expect(v.itens.roupa_cima).not.toBe('polo_piquet');
  });
  it('estilo da pessoa não muda a semente (mesmo rosto)', () => {
    const a = visualDe(M, { g: 'f', sk: 3, ey: 2, mo: 1 })!, b = visualDe(M, { g: 'f', sk: 3, ey: 2, mo: 1, est: 'social' })!;
    expect(b.itens.olhos).toBe(a.itens.olhos); expect(b.itens.boca).toBe(a.itens.boca); expect(b.rampas.pele).toEqual(a.rampas.pele);
  });
  it('NPC não usa marca com identidade pendente', () => {
    const evitar = new Set<string>(); for (const i of ITENS) if (i.identidade_pendente && i.v2) Object.values(i.v2).forEach(m => evitar.add(m));
    for (let k = 0; k < 60; k++) { const v = visualDe(M, { g: k % 2 ? 'f' : 'm', sk: k % 6, n: 'npc' + k }, { evitar })!; for (const id of Object.values(v.itens)) expect(evitar.has(id)).toBe(false); }
  });
});

describe('estilo pessoal dos NPCs', () => {
  it('9 estilos, sorteio fixo por pessoa e década', () => {
    expect(ESTILOS.length).toBe(9);
    const q = { semente: 'ana', idade: 27, big5: { O: 70, E: 60 } };
    expect(estiloDe(q)).toBe(estiloDe(q));
  });
  it('nenhum estilo é impossível pra ninguém (sem determinismo por renda ou profissão)', () => {
    const P = pesosEstilo({ semente: 'x', idade: 40, prof: 'advogado', renda: 30000 }); for (const e of ESTILOS) expect(P[e]).toBeGreaterThan(0);
  });
  it('profissão e personalidade puxam: muitos advogados de alta renda tendem a social/elegante mais que a média', () => {
    const n = 400, conta = (f: (k: number) => Parameters<typeof estiloDe>[0]) => Array.from({ length: n }, (_, k) => estiloDe(f(k))).filter(e => e === 'social' || e === 'elegante').length;
    expect(conta(k => ({ semente: 'a' + k, idade: 45, prof: 'advogado', renda: 20000, big5: { C: 70 } }))).toBeGreaterThan(conta(k => ({ semente: 'a' + k, idade: 45 })));
  });
  it('a maioria mantém o estilo na década seguinte', () => {
    let fica = 0; for (let k = 0; k < 300; k++) { const a = estiloDe({ semente: 'p' + k, idade: 25 }); if (estiloAtualizado(a, { semente: 'p' + k, idade: 35 }) === a) fica++; }
    expect(fica / 300).toBeGreaterThan(0.55);
  });
});

describe('tinta de roupa centrada na cor escolhida', () => {
  const cinza = (v: number[]): Raw => ({ w: v.length, h: 1, d: new Uint8ClampedArray(v.flatMap(x => [x, x, x, 255])) });
  it('peça desenhada em cinza escuro ou claro sai com o tom mais comum na cor escolhida', () => {
    const R = rampaDeCor('#c0392b'), meio = R[3];
    for (const base of [30, 126, 196]) { const t = tingir(cinza([base - 10, base, base, base, base + 10]), R, null, 255, true); const hex = '#' + [...t.d.slice(4, 7)].map(x => x.toString(16).padStart(2, '0')).join(''); expect(hex).toBe(meio); }
  });
  it('sombra continua mais escura e brilho mais claro', () => {
    const t = tingir(cinza([10, 30, 30, 30, 120]), rampaDeCor('#2b5fa8'), null, 255, true), L = (k: number) => t.d[k * 4] + t.d[k * 4 + 1] + t.d[k * 4 + 2];
    expect(L(0)).toBeLessThan(L(1)); expect(L(4)).toBeGreaterThan(L(1));
  });
  it('o plano liga a centralização só nos canais de roupa', () => {
    const v = visualDe(M, { g: 'm', sk: 2, roupa: roupaVisual(ter('u_polo_piquet')) })!, P = planejar(M, v);
    const roupa = P.ops.find(o => o.item === 'polo_piquet')!, boca = P.ops.find(o => o.item === v.itens.boca)!;
    expect(roupa.tinta[0].meio).toBe(true); expect(boca.tinta[0]?.meio ?? false).toBe(false);
  });
});
