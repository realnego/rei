// Marketplace ampliado (lote 07): anúncios fixos no mês e vindos dos catálogos reais, filtro e busca,
// venda de roupa sem virar máquina de dinheiro, veículo sem marca no anúncio.
import { describe, expect, it } from 'vitest';
import { ofertasDoMes, filtrar, vendaPeca, nomeVeiculo, spriteVeiculo, catDaPeca, catDoMovel, CATS, MKT, type Fontes } from '../../src/game/mercado';
import { CASA } from '../../src/game/casa';
import { ITENS } from '../../src/game/equipamento';
import B from '../../data/bens_investimentos.json';

const F: Fontes = { casa: Object.keys(CASA.itens), roupas: ITENS.slice(0, 120).map(i => ({ id: i.id, slot: i.slot })), veiculos: B.CARS.map((c, i) => ({ i, c: c.c })) };

describe('Marketplace', () => {
  it('anúncios do mês são os mesmos ao reabrir e mudam no mês seguinte', () => {
    expect(JSON.stringify(ofertasDoMes(30, F))).toBe(JSON.stringify(ofertasDoMes(30, F)));
    expect(JSON.stringify(ofertasDoMes(31, F))).not.toBe(JSON.stringify(ofertasDoMes(30, F)));
  });
  it('tem as seis categorias, sem anúncio repetido, e tudo vem do catálogo real', () => {
    for (let m = 0; m < 24; m++) {
      const O = ofertasDoMes(m, F); expect(new Set(O.map(o => o.id)).size).toBe(O.length);
      expect(new Set(O.map(o => o.cat))).toEqual(new Set(CATS));
      for (const o of O) {
        if (o.cat === 'casa' || o.cat === 'eletronicos') { expect(CASA.itens).toHaveProperty(o.ref); expect([1, 2, 3]).toContain(o.q); expect(catDoMovel(o.ref)).toBe(o.cat); }
        else if (o.cat === 'veiculos') { const c = B.CARS[+o.ref]; expect(c).toBeTruthy(); expect(c.c).toBeLessThanOrEqual(MKT.veiculo_preco_max); }
        else { const i = ITENS.find(x => x.id === o.ref)!; expect(i).toBeTruthy(); expect(catDaPeca(i.slot)).toBe(o.cat); }
        const C = MKT.cats[o.cat]; expect(o.e).toBeGreaterThanOrEqual(C.estado[0]); expect(o.e).toBeLessThanOrEqual(C.estado[1]); expect(o.pct).toBeGreaterThanOrEqual(C.desconto[0]); expect(o.pct).toBeLessThanOrEqual(C.desconto[1]);
      }
    }
  });
  it('filtra por categoria e busca sem acento, exigindo todas as palavras', () => {
    const L = [{ cat: 'casa' as const, n: 'Geladeira duplex' }, { cat: 'calcados' as const, n: 'Tênis de corrida' }, { cat: 'roupas' as const, n: 'Camisa de time' }];
    expect(filtrar(L, 'tudo', 'tenis', x => x.n).map(x => x.n)).toEqual(['Tênis de corrida']);
    expect(filtrar(L, 'casa', '', x => x.n)).toHaveLength(1); expect(filtrar(L, 'tudo', 'camisa time', x => x.n)).toHaveLength(1);
    expect(filtrar(L, 'tudo', 'camisa corrida', x => x.n)).toHaveLength(0);
  });
  it('vender roupa no Marketplace nunca paga mais que o menor preço de compra de usado', () => {
    const menor = Math.min(MKT.cats.roupas.desconto[0], MKT.cats.calcados.desconto[0], MKT.cats.acessorios.desconto[0]);
    for (const preco of [50, 300, 5000, 40000]) for (const rev of [0, preco * 0.2, preco * 0.9]) expect(vendaPeca(rev, preco)).toBeLessThan(preco * menor);
  });
  it('anúncio de veículo não usa marca e tem desenho por tipo', () => {
    for (const c of B.CARS as { n: string; t?: string; moto?: number }[]) { const t = c.t ?? (c.moto ? 'moto' : 'hatch'); const n = nomeVeiculo(t);
      for (const marca of ['Honda', 'VW', 'Chevrolet', 'Toyota', 'BMW', 'Porsche', 'Fiat']) expect(n).not.toContain(marca); }
    for (const t of Object.keys(MKT.nome_veiculo)) expect(spriteVeiculo(t)).toBeTruthy();
  });
});
