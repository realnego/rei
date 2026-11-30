import { describe, it, expect } from 'vitest';
import { gerarConvivio, gerarPreso, interagir, subornar, conversarGuarda, mesConvivio, rixaDoMes, temRixa, relInicial, sabeCrime, sabeJeito, precoPedido, eventoDeCela, preencher, CONV } from '../../src/game/presos';
import { CRIMES } from '../../src/game/penal';

const ctx = { faccoes: ['CM', 'LB', 'TDM'], side: 'CM', bairros: ['Peixinhos', 'Ibura'], mes: 10, relFac: { CM: 40, LB: -40 } };
const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
const meio = () => 0.5;

describe('presos e convivência', () => {
  it('a cela tem os colegas, o pavilhão e os agentes; a lotação passa das vagas', () => {
    const cv = gerarConvivio(ctx, meio);
    expect(cv.presos.filter(p => p.naCela)).toHaveLength(CONV.cela.colegas);
    expect(cv.presos.filter(p => !p.naCela)).toHaveLength(CONV.cela.pavilhao);
    expect(cv.guardas).toHaveLength(CONV.guardas.quantos);
    expect(cv.cela.lotacao).toBeGreaterThan(cv.cela.vagas);
  });

  it('todo preso tem um crime do código penal e uma pena', () => {
    const cv = gerarConvivio(ctx, Math.random);
    for (const p of cv.presos) { expect(CRIMES[p.tp], p.tp).toBeTruthy(); expect(p.pena).toBeGreaterThan(0); }
  });

  it('mesma facção começa parceiro, facção rival começa torto', () => {
    expect(relInicial('CM', ctx, 'tranquilo')).toBeGreaterThan(relInicial('LB', ctx, 'tranquilo'));
    expect(relInicial('LB', ctx, 'brabo')).toBeLessThan(0);
  });

  it('o frente da tua facção fica no pavilhão', () => {
    const cv = gerarConvivio(ctx, seq(0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.05));
    const fr = cv.presos.find(p => p.frente); if (fr) expect(fr.faccao).toBe('CM');
  });

  it('parceiro do bonde preso cai na tua cela e já é chapa', () => {
    const cv = gerarConvivio({ ...ctx, amigos: [{ nome: 'Biu Pancada' }] }, meio);
    const b = cv.presos.find(p => p.doBonde)!; expect(b.naCela).toBe(true); expect(b.rel).toBe(60); expect(sabeCrime(b)).toBe(true);
  });

  it('trocar ideia revela o crime e depois o jeito', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[0];
    expect(sabeCrime(p)).toBe(false);
    interagir(cv, p.id, 'conversar', { ...ctx, grana: 0 }, meio); expect(sabeCrime(p)).toBe(true); expect(sabeJeito(p)).toBe(false);
    interagir(cv, p.id, 'conversar', { ...ctx, mes: 11, grana: 0 }, meio); expect(sabeJeito(p)).toBe(true);
  });

  it('só uma interação por preso no mês', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[0];
    interagir(cv, p.id, 'conversar', { ...ctx, grana: 0 }, meio);
    expect(interagir(cv, p.id, 'conversar', { ...ctx, grana: 0 }, meio).erro).toBeTruthy();
  });

  it('pedir uma força precisa de intimidade', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[0]; p.rel = 0;
    expect(interagir(cv, p.id, 'favor', { ...ctx, grana: 0 }, meio).erro).toBeTruthy();
  });

  it('provocar azeda a relação e sair na mão abre briga', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[1]; const r0 = p.rel;
    interagir(cv, p.id, 'provocar', { ...ctx, grana: 0 }, () => 0.99); expect(p.rel).toBeLessThan(r0);
    const r = interagir(cv, cv.presos[2].id, 'briga', { ...ctx, grana: 0 }, meio); expect(r.luta).toBeTruthy(); expect(r.fx.falta).toBe('media');
  });

  it('rixa abaixo do limite e proteção de chapa diminui o ataque', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[5]; p.rel = -60; expect(temRixa(p)).toBe(true);
    expect(rixaDoMes(cv, 0, 10, () => 0.2)).toBe(p);
    cv.presos[0].protege = 20; expect(rixaDoMes(cv, 0, 10, () => 0.2)).toBeNull();
  });

  it('agente corrupto aceita; agente correto pode te entregar', () => {
    const cv = gerarConvivio(ctx, meio); const g = cv.guardas[0];
    g.traco = 'corrupto'; expect(subornar(cv, g.id, 'comida', { grana: 99999, mes: 10 }, () => 0.1).aceitou).toBe(true);
    g.traco = 'correto'; const r = subornar(cv, g.id, 'celular', { grana: 99999, mes: 10 }, () => 0.3);
    expect(r.entregou).toBe(true); expect(r.fx.falta).toBe('grave'); expect(r.fx.corrupcao).toBe(true);
  });

  it('agente ganancioso cobra mais caro, e relação boa dá desconto', () => {
    const cv = gerarConvivio(ctx, meio); const g = cv.guardas[0];
    g.traco = 'corrupto'; const base = precoPedido(g, 'celular'); g.traco = 'ganancioso'; expect(precoPedido(g, 'celular')).toBeGreaterThan(base);
    g.traco = 'corrupto'; g.rel = 90; expect(precoPedido(g, 'celular')).toBeLessThan(base);
  });

  it('conversar com o agente mostra o jeito dele', () => {
    const cv = gerarConvivio(ctx, meio); const g = cv.guardas[1]; conversarGuarda(cv, g.id, 10);
    expect(g.conhece).toBe(2); expect(conversarGuarda(cv, g.id, 10).erro).toBeTruthy();
  });

  it('quem cumpriu a pena sai e chega gente nova no lugar', () => {
    const cv = gerarConvivio(ctx, meio); const p = cv.presos[0]; p.cumprido = p.pena - 1;
    const r = mesConvivio(cv, ctx, () => 0.9); expect(r.sairam).toContain(p); expect(cv.presos).toHaveLength(CONV.cela.colegas + CONV.cela.pavilhao);
  });

  it('evento de cela troca os nomes pelos vulgos', () => {
    const cv = gerarConvivio(ctx, meio); const e = eventoDeCela(cv, meio)!;
    expect(preencher(e.ev.t, e.a, e.b)).not.toContain('{a}');
  });

  it('não tem dois presos com o mesmo vulgo', () => {
    for (let i = 0; i < 20; i++) { const cv = gerarConvivio(ctx, Math.random); expect(new Set(cv.presos.map(p => p.vulgo)).size).toBe(cv.presos.length); }
  });

  it('preso de fora da cela pode ser de qualquer facção ou neutro', () => {
    const p = gerarPreso('x', { ...ctx, side: null }, false, () => 0.95); expect(p.faccao).toBeNull();
  });
});
