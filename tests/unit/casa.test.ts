// Casa por dentro (lote 05, parte 7): desgaste, quebra, conserto, troca, reformas no imóvel, conforto e eventos.
import { describe, it, expect } from 'vitest';
import { novaCasa, ajustarCasa, mesCasa, conforto, fatorConta, comprar, consertar, vender, reformar, podeReformar, proximaReforma, precoItem, condicao, CASA } from '../../src/game/casa';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ctx = (mes = 5, o = {}) => ({ mes, casa: 0, hp: 1, alugada: false, chuva: false, ...o });

describe('Casa por dentro', () => {
  it('casa nova vem com o kit básico meio usado, sem sorteio', () => {
    const c = novaCasa(10, 0); expect(c.mv.map(m => m.k)).toEqual(CASA.kit_inicial); expect(c.mv.every(m => m.q === 1 && m.e === CASA.estado_inicial)).toBe(true);
  });
  it('save sem casa ganha o kit; mudar de imóvel zera reformas mas leva os móveis', () => {
    const c = ajustarCasa(undefined, 0, 0); reformar(c, 'pintura', false); expect(c.ref.pintura).toBe(1);
    const d = ajustarCasa(c, 3, 4); expect(d.ref).toEqual({}); expect(d.mv.length).toBe(CASA.kit_inicial.length);
  });
  it('móvel se gasta com o tempo e um dia quebra; quebrado não dá conforto', () => {
    const c = novaCasa(0, 0); const cf0 = conforto(c, 1); const rnd = semente(3);
    for (let m = 1; m <= 200; m++) mesCasa(c, ctx(m), rnd);
    expect(c.mv.every(m => m.e === 0)).toBe(true); expect(conforto(c, 1)).toBeLessThan(cf0);
  });
  it('modelo top dura mais que o simples', () => {
    const a = novaCasa(0, 0), b = novaCasa(0, 0); comprar(a, 'geladeira', 1, 0); comprar(b, 'geladeira', 3, 0);
    for (let m = 1; m <= 60; m++) { mesCasa(a, ctx(m), () => 0.5); mesCasa(b, ctx(m), () => 0.5); }
    expect(b.mv.find(m => m.k === 'geladeira')!.e).toBeGreaterThan(a.mv.find(m => m.k === 'geladeira')!.e);
  });
  it('conserto volta pra bom estado mas não deixa novo; troca devolve o valor do usado', () => {
    const c = novaCasa(0, 0); c.mv[0].e = 0; expect(consertar(c, c.mv[0].k)).toBe(true); expect(c.mv[0].e).toBe(CASA.conserto.volta_a);
    expect(consertar(c, c.mv[0].k)).toBe(false);
    const volta = comprar(c, 'tv', 3, 5); expect(volta).toBeGreaterThan(0); expect(c.mv.filter(m => m.k === 'tv')).toHaveLength(1); expect(c.mv.find(m => m.k === 'tv')!.q).toBe(3);
    expect(vender(c, 'tv')).toBe(Math.round(precoItem('tv', 3) * CASA.venda_pct)); expect(c.mv.some(m => m.k === 'tv')).toBe(false);
  });
  it('casa alugada só aceita reforma leve e cada reforma para no último nível', () => {
    const c = novaCasa(0, 0); expect(podeReformar('piso', true)).toBe(false); expect(reformar(c, 'piso', true)).toBe(false);
    for (let i = 0; i < 5; i++) reformar(c, 'pintura', true); expect(c.ref.pintura).toBe(3); expect(proximaReforma(c, 'pintura')).toBeNull();
  });
  it('reforma e móvel bom sobem o conforto; LED baixa a conta e aparelho top gasta menos luz', () => {
    const c = novaCasa(0, 0); const a = conforto(c, 1), f = fatorConta(c); reformar(c, 'decoracao', false); comprar(c, 'sofa', 2, 0);
    expect(conforto(c, 1)).toBeGreaterThan(a); reformar(c, 'iluminacao', false); reformar(c, 'iluminacao', false);
    const f2 = fatorConta(c); comprar(c, 'chuveiro', 3, 0); expect(fatorConta(c)).toBeLessThan(f2); expect(f2).toBeLessThan(f + 0.05);
  });
  it('no máximo um evento doméstico por mês e o calor só pega casa sem ventilação', () => {
    const c = novaCasa(0, 0); for (let m = 0; m < 50; m++) expect(mesCasa(c, ctx(m), () => 0).eventos.length).toBeLessThanOrEqual(CASA.max_eventos_mes);
    const d = novaCasa(0, 0); expect(condicao('calor&!refresca', d, ctx(0), 50)).toBe(false); vender(d, 'ventilador'); expect(condicao('calor&!refresca', d, ctx(0), 50)).toBe(true); expect(condicao('calor&!refresca', d, ctx(6), 50)).toBe(false);
    expect(condicao('chuva&pintura<2', d, ctx(4, { chuva: true }), 50)).toBe(true); reformar(d, 'pintura', false); reformar(d, 'pintura', false); expect(condicao('chuva&pintura<2', d, ctx(4, { chuva: true }), 50)).toBe(false);
  });
  it('save da casa não cresce com o tempo', () => {
    // o tamanho depende do catálogo (comprou de tudo), não do tempo: depois da 1ª rodada de compras ele para de crescer
    const c = novaCasa(0, 0); const rnd = semente(9); let t1 = 0;
    for (let m = 1; m <= 600; m++) { mesCasa(c, ctx(m), rnd); if (m % 100 === 0) { for (const k of Object.keys(CASA.itens)) comprar(c, k, 2, m); if (!t1) t1 = JSON.stringify(c).length; } }
    expect(c.mv.length).toBeLessThanOrEqual(Object.keys(CASA.itens).length); expect(JSON.stringify(c).length).toBeLessThan(t1 * 1.15);
  });
});
