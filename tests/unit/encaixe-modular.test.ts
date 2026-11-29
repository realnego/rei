// Vitest: onde cada peça do kit modular vai no corpo (src/arte/modular/encaixe.ts).
import { describe, expect, it } from 'vitest';
import { CAMADAS, CORPOS, PECAS, REGRAS, TELA, lugarDaPeca, montar, ordemDe, peca, slotDe } from '../../src/arte/modular/encaixe';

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

  it('a calça começa no cós e vai até o tornozelo, e o cós dela cobre o da roupa de baixo', () => {
    for (const p of PECAS.filter(x => x.categoria === 'calca')) {
      const r = REGRAS.calca, [l] = lugarDaPeca(M, p, r);
      expect(l.y).toBeCloseTo(M.ancoras.cos + (r.dy ?? 0) * M.altura, 5);
      expect(l.y + l.h).toBeGreaterThanOrEqual(M.ancoras.tornozelos - 1);
      const s = l.w / p.largura, s0 = (M.ancoras.tornozelos - M.ancoras.cos + (r.extra ?? 0) * M.altura) / p.altura;
      if (s < s0 * (r.limite ?? 1) - 1e-6 && l.y + l.h < M.ancoras.tornozelos + r.margem_max! * M.altura - 0.5) expect(p.geom!.topo * l.w, p.id).toBeGreaterThanOrEqual(M.medidas.cos * (r.min_fator ?? 1) - 0.5);
    }
  });

  it('camisa e regata: o corpo da peça tem a largura do tronco e desce até o cós (ou bate no limite)', () => {
    for (const cat of ['regata', 'camiseta']) for (const p of PECAS.filter(x => x.categoria === cat)) {
      const r = REGRAS[cat], [l] = lugarDaPeca(M, p, r), s = l.w / p.largura, s0 = M.medidas.tronco * r.fator! / (p.largura * p.geom!.corpo);
      expect(s).toBeGreaterThanOrEqual(s0 - 1e-9);
      expect(s).toBeLessThanOrEqual(s0 * r.limite! + 1e-9);
      if (s < s0 * r.limite! - 1e-6) expect(l.y + l.h, p.id).toBeGreaterThanOrEqual(M.ancoras.cos + r.margem! * M.altura - 0.5);
      expect(l.x + l.w / 2).toBeCloseTo(M.ancoras.centro_x, 5);
    }
  });

  it('a calça nunca passa do tornozelo (não engole o tênis), em nenhum corpo', () => {
    for (const c of Object.values(CORPOS)) for (const p of PECAS.filter(x => x.categoria === 'calca')) {
      const r = REGRAS.calca, [l] = lugarDaPeca(c, p, r);
      expect(l.y + l.h, p.id).toBeLessThanOrEqual(c.ancoras.tornozelos + r.margem_max! * c.altura + 1e-6);
    }
  });

  it('o tênis de frente tem a largura dos pés do corpo, não do quadril', () => {
    const p = PECAS.find(x => x.categoria === 'tenis_frente')!;
    for (const c of Object.values(CORPOS)) expect(lugarDaPeca(c, p, REGRAS.tenis_frente)[0].w).toBeCloseTo(c.medidas.pes * REGRAS.tenis_frente.fator!, 5);
  });

  it('a bermuda cobre a cueca: desce pelo menos até o fim da roupa de baixo (ou bate no limite)', () => {
    for (const p of PECAS.filter(x => x.categoria === 'bermuda')) {
      const r = REGRAS.bermuda, [l] = lugarDaPeca(M, p, r), s = l.w / p.largura, s0 = M.medidas.cos * r.fator! / (p.largura * p.geom!.topo);
      if (s < s0 * r.limite! - 1e-6) expect(l.y + l.h, p.id).toBeGreaterThanOrEqual(M.ancoras.roupa_baixo_fim + r.margem! * M.altura - 0.5);
    }
  });

  it('peça na tela padrão (formato do kit) entra 1:1: o centro e o chão da tela caem no centro e nos pés do corpo', () => {
    for (const c of Object.values(CORPOS)) {
      const [l] = lugarDaPeca(c, { largura: TELA.largura, altura: TELA.altura, categoria: 'camiseta', tela: true }, REGRAS.camiseta);
      expect(l.w).toBe(TELA.largura);
      expect(l.x + TELA.centro_x).toBe(c.ancoras.centro_x);
      expect(l.y + TELA.chao_y).toBe(c.altura);
    }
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

  it('moletom fechado esconde a camiseta de baixo; jaqueta não', () => {
    const cam = primeira('camiseta'), mol = primeira('moletom'), jaq = primeira('jaqueta');
    expect(montar('masc_adulto', [cam.id, mol.id]).map(x => x.id)).not.toContain(cam.id);
    expect(montar('masc_adulto', [cam.id, jaq.id]).map(x => x.id)).toContain(cam.id);
  });

  it('peça que não existe é ignorada', () => {
    expect(montar('masc_adulto', ['nao-existe']).length).toBe(1);
    expect(peca('nao-existe')).toBeUndefined();
  });
});
