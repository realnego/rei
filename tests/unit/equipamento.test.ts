// Vitest: roupas e acessórios (src/game/equipamento.ts), com o catálogo de data/equipamentos.json.
import { describe, expect, it } from 'vitest';
import E from '../../data/equipamentos.json';
import {
  ITENS, MARCAS, SLOTS, bonusRole, desfazer, estiloTotal, guardaRoupaInicial, guardar, item, multiplicadorRespeito,
  oleoAoVestir, oleoMensal, tirar, vestir, visualDe,
} from '../../src/game/equipamento';

describe('catálogo', () => {
  it('cada peça tem um lugar que existe, uma marca que existe e ids únicos', () => {
    const slots = new Set(SLOTS.map(s => s.id));
    expect(new Set(ITENS.map(i => i.id)).size).toBe(ITENS.length);
    for (const i of ITENS) {
      expect(slots.has(i.slot), i.id).toBe(true);
      expect(MARCAS[i.marca], i.id).toBeTruthy();
      expect(i.preco, i.id).toBeGreaterThan(0);
    }
  });

  it('só Ciclone e Senway aumentam o óleo', () => {
    const comOleo = Object.entries(MARCAS).filter(([, m]) => m.oleo > 0).map(([k]) => k).sort();
    expect(comOleo).toEqual(['ciclone', 'senway']);
  });
});

describe('guarda-roupa', () => {
  it('começa com as peças iniciais vestidas', () => {
    const g = guardaRoupaInicial();
    expect(g.tem).toEqual(E.inicial);
    expect(Object.values(g.veste).sort()).toEqual([...E.inicial].sort());
  });

  it('vestir troca a peça do mesmo lugar, e só veste o que tem', () => {
    let g = guardar(guardaRoupaInicial(), 'camiseta_ciclone');
    g = vestir(g, 'camiseta_ciclone');
    expect(g.veste.camisa).toBe('camiseta_ciclone');
    expect(g.tem).toContain('camiseta_branca');
    expect(vestir(g, 'puffer_preta')).toEqual(g);
  });

  it('não guarda peça repetida nem peça que não existe', () => {
    const g = guardaRoupaInicial();
    expect(guardar(g, 'chinelo').tem).toHaveLength(g.tem.length);
    expect(guardar(g, 'nao_existe').tem).toHaveLength(g.tem.length);
  });

  it('tirar e desfazer esvaziam o lugar', () => {
    const g = guardaRoupaInicial();
    expect(tirar(g, 'tenis').veste.tenis).toBeUndefined();
    const d = desfazer(g, 'chinelo');
    expect(d.tem).not.toContain('chinelo');
    expect(d.veste.tenis).toBeUndefined();
  });
});

describe('estilo e óleo', () => {
  const com = (...ids: string[]) => ids.reduce((g, id) => vestir(guardar(g, id), id), guardaRoupaInicial());

  it('estilo soma o da peça e o da marca', () => {
    const base = estiloTotal(guardaRoupaInicial());
    const g = com('molinha');
    const m = item('molinha')!, c = item('chinelo')!;
    expect(estiloTotal(g)).toBe(base - c.estilo + m.estilo + MARCAS[m.marca].estilo_extra);
  });

  it('roupa sem marca não soma óleo; Ciclone e Senway somam por peça, e a molinha soma o extra', () => {
    expect(oleoMensal(guardaRoupaInicial())).toBe(0);
    expect(oleoMensal(com('camiseta_ciclone', 'moletom_faixa'))).toBe(MARCAS.ciclone.oleo + MARCAS.senway.oleo);
    expect(oleoMensal(com('molinha'))).toBe(MARCAS.ciclone.oleo + item('molinha')!.oleo!);
    expect(oleoMensal(com('bucket_azul', 'cano_alto_branco'))).toBe(0);
  });

  it('vestir marca que chama atenção sobe o óleo na hora', () => {
    expect(oleoAoVestir('bone_ciclone')).toBe(E.oleo_ao_vestir_marca);
    expect(oleoAoVestir('bucket_azul')).toBe(0);
  });

  it('estilo rende respeito e interesse no rolê, nunca menos que sem roupa', () => {
    expect(multiplicadorRespeito(0)).toBe(1);
    expect(multiplicadorRespeito(E.estilo_respeito_divisor)).toBe(2);
    expect(multiplicadorRespeito(-10)).toBe(1);
    expect(bonusRole(E.estilo_role_divisor * 3)).toBe(3);
    expect(bonusRole(0)).toBe(0);
  });
});

describe('visualDe', () => {
  it('junta o visual de tudo o que está vestido', () => {
    const g = vestir(guardar(guardaRoupaInicial(), 'bone_preto'), 'bone_preto');
    const v = visualDe(g);
    expect(v.chapeu).toEqual(item('bone_preto')!.visual.chapeu);
    expect(v.topo).toEqual(item('camiseta_branca')!.visual.topo);
    expect(v.calcado).toEqual(item('chinelo')!.visual.calcado);
  });
});
