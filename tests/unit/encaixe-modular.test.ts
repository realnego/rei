// Vitest: onde cada peça do kit modular vai no corpo (src/arte/modular/encaixe.ts).
import { describe, expect, it } from 'vitest';
import { CAMADAS, CORPOS, PECAS, REGRAS, lugarDaPeca, montar, ordemDe, peca, slotDe } from '../../src/arte/modular/encaixe';

const M = CORPOS.masc_adulto;
const primeira = (cat: string) => PECAS.find(p => p.categoria === cat)!;

describe('metadados do kit', () => {
  it('ids únicos, e toda peça tem categoria com camada e status', () => {
    expect(new Set(PECAS.map(p => p.id)).size).toBe(PECAS.length);
    for (const p of PECAS) {
      expect(CAMADAS.includes(p.categoria), p.id).toBe(true);
      expect(['ok', 'ajuste', 'incompativel']).toContain(p.status);
    }
  });

  it('toda peça que dá pra vestir tem regra de encaixe', () => {
    for (const p of PECAS.filter(x => x.status !== 'incompativel' || ['tenis', 'chinelo'].includes(x.categoria))) expect(REGRAS[p.categoria], p.id).toBeTruthy();
  });

  it('cada corpo tem todas as âncoras em ordem de cima pra baixo', () => {
    for (const c of Object.values(CORPOS)) {
      const A = c.ancoras, ordem = [A.topo, A.olhos, A.queixo, A.pescoco, A.ombros, A.peito, A.cintura, A.quadril, A.joelhos, A.tornozelos, A.pes];
      expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
      expect(A.pes).toBeLessThanOrEqual(c.altura);
    }
  });
});

describe('lugarDaPeca', () => {
  it('nunca deforma: a proporção da peça se mantém', () => {
    for (const cat of ['regata', 'calca', 'bermuda', 'corrente', 'cabelo', 'bone']) {
      const p = primeira(cat), [l] = lugarDaPeca(M, p, REGRAS[cat]);
      expect(l.w / l.h).toBeCloseTo(p.largura / p.altura, 5);
    }
  });

  it('a calça vai do quadril ao tornozelo', () => {
    const p = primeira('calca'), r = REGRAS.calca, [l] = lugarDaPeca(M, p, r);
    expect(l.h).toBeCloseTo(M.ancoras.tornozelos - M.ancoras.quadril + (r.extra ?? 0) * M.altura, 5);
    expect(l.y).toBeCloseTo(M.ancoras.quadril + (r.dy ?? 0) * M.altura, 5);
  });

  it('a regata tem a largura do tronco vezes o fator, centrada no corpo', () => {
    const p = primeira('regata'), [l] = lugarDaPeca(M, p, REGRAS.regata);
    expect(l.w).toBeCloseTo(M.medidas.tronco * REGRAS.regata.fator!, 5);
    expect(l.x + l.w / 2).toBeCloseTo(M.ancoras.centro_x, 5);
  });

  it('o ajuste fino desloca e escala sem mexer na proporção', () => {
    const p = primeira('regata'), [a] = lugarDaPeca(M, p, REGRAS.regata), [b] = lugarDaPeca(M, p, REGRAS.regata, { dx: 5, dy: -3, escala: 1.1 });
    expect(b.w).toBeCloseTo(a.w * 1.1, 5);
    expect(b.x + b.w / 2).toBeCloseTo(a.x + a.w / 2 + 5, 5);
    expect(b.y).toBeCloseTo(a.y - 3, 5);
  });

  it('tênis vem em par: o segundo espelhado do outro lado', () => {
    const ls = lugarDaPeca(M, primeira('tenis'), REGRAS.tenis);
    expect(ls).toHaveLength(2);
    expect(ls[1].espelho).toBe(true);
    expect((ls[0].x + ls[1].x) / 2).toBeCloseTo(M.ancoras.centro_x - ls[0].w / 2, 5);
  });
});

describe('montar', () => {
  it('desenha o corpo primeiro e as peças na ordem das camadas', () => {
    const ids = [primeira('bone').id, primeira('calca').id, primeira('regata').id, primeira('cabelo').id];
    const l = montar('masc_adulto', ids);
    expect(l[0].categoria).toBe('corpo');
    const ordens = l.map(x => ordemDe(x.categoria));
    expect([...ordens].sort((a, b) => a - b)).toEqual(ordens);
  });

  it('o ajuste de ordem põe uma peça por cima de outra', () => {
    const cor = primeira('corrente'), mol = primeira('moletom');
    expect(montar('masc_adulto', [cor.id, mol.id]).map(x => x.id).slice(-1)).toEqual([mol.id]);
    expect(montar('masc_adulto', [cor.id, mol.id], { [cor.id]: { ordem: 5 } }).map(x => x.id).slice(-1)).toEqual([cor.id]);
  });

  it('uma peça por slot: vestir outra calça troca a de antes', () => {
    const [c1, c2] = PECAS.filter(p => p.categoria === 'calca');
    const l = montar('masc_adulto', [c1.id, c2.id]);
    expect(l.filter(x => slotDe(x.categoria) === 'pernas').map(x => x.id)).toEqual([c2.id]);
  });

  it('peça que não existe é ignorada', () => {
    expect(montar('masc_adulto', ['nao-existe']).length).toBe(1);
    expect(peca('nao-existe')).toBeUndefined();
  });
});
