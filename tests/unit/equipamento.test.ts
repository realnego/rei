// Vitest: roupas e acessórios (src/game/equipamento.ts), com o catálogo de data/equipamentos.json.
import { describe, expect, it } from 'vitest';
import E from '../../data/equipamentos.json';
import {
  ITENS, MARCAS, SLOTS, bonusRole, desfazer, estiloTotal, guardaRoupaInicial, guardar, item, multiplicadorRespeito,
  naEscama, oleoDaPeca, oleoFixo, tirar, trocarOleo, vestir, visualDe,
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

  it('só Ciclone e SemWay aumentam o óleo, e a Frevo não existe mais', () => {
    const comOleo = Object.entries(MARCAS).filter(([, m]) => m.oleo > 0).map(([k]) => k).sort();
    expect(comOleo).toEqual(['ciclone', 'semway']);
    expect(MARCAS.frevo).toBeUndefined();
    expect(ITENS.some(i => i.marca === 'frevo')).toBe(false);
  });

  it('Ciclone é a mais cara, depois SemWay, e as duas acima de sem marca', () => {
    const media = (m: string) => { const p = ITENS.filter(i => i.marca === m).map(i => i.preco / (ITENS.filter(j => j.slot === i.slot && j.marca === 'sem').reduce((a, j) => a + j.preco, 0) / Math.max(1, ITENS.filter(j => j.slot === i.slot && j.marca === 'sem').length) || 1)); return p.reduce((a, b) => a + b, 0) / p.length; };
    expect(media('ciclone')).toBeGreaterThan(media('semway'));
    expect(media('semway')).toBeGreaterThan(media('mike'));
  });

  it('toda roupa de Ciclone, SemWay e Mike mostra o símbolo da marca', () => {
    for (const i of ITENS.filter(x => ['ciclone', 'semway', 'mike'].includes(x.marca) && ['cabeca', 'camisa', 'jaqueta', 'calca', 'tenis', 'lado'].includes(x.slot))) {
      const parte = Object.values(i.visual)[0] as { logo?: { marca: string } };
      expect(parte.logo?.marca, i.id).toBe(i.marca);
      expect(i.icone.logo, i.id).toBeTruthy();
    }
  });

  it('o catálogo dobrou: mais de 100 peças', () => {
    expect(ITENS.length).toBeGreaterThanOrEqual(100);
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

  it('óleo fixo: sem marca não soma; Ciclone e SemWay somam por peça; a molinha soma o extra', () => {
    expect(oleoFixo(guardaRoupaInicial())).toBe(0);
    expect(oleoFixo(com('camiseta_ciclone', 'moletom_faixa'))).toBe(MARCAS.ciclone.oleo + MARCAS.semway.oleo);
    expect(oleoFixo(com('molinha'))).toBe(MARCAS.ciclone.oleo + item('molinha')!.oleo!);
    expect(oleoFixo(com('bucket_azul', 'cano_alto_branco'))).toBe(0);
  });

  it('quanto mais grossa a corrente, mais óleo', () => {
    const o = (id: string) => oleoDaPeca(item(id)!);
    expect(o('corrente_ouro_fina')).toBeLessThan(o('corrente_ouro_cruz'));
    expect(o('corrente_ouro_cruz')).toBeLessThan(o('corrente_ouro_grossa'));
    expect(o('corrente_ouro_grossa')).toBeLessThan(o('corrente_ouro_pesada'));
    expect(o('corrente_prata_fina')).toBeLessThan(o('corrente_prata_grossa'));
  });

  it('na escama só com roupa chique E no óleo: Mike sem óleo não, só ouro não, Ciclone completo sim', () => {
    expect(naEscama(guardaRoupaInicial())).toBe(false);
    expect(naEscama(com('camiseta_mike_preta', 'bermuda_mike', 'runner_mike', 'bone_mike_vermelho'))).toBe(false);
    expect(naEscama(com('corrente_ouro_pesada', 'relogio_cravejado'))).toBe(false);
    expect(naEscama(com('camiseta_ciclone_azul', 'calca_ciclone', 'runner_ciclone', 'bone_ciclone'))).toBe(true);
    expect(naEscama(com('camiseta_semway_verde', 'moletom_semway_verde', 'cano_semway', 'bucket_semway', 'corrente_prata_grossa'))).toBe(true);
  });

  it('trocar de roupa tira o óleo da antiga e põe o da nova, entre 0 e 100', () => {
    expect(trocarOleo(20, 0, 5)).toBe(25);
    expect(trocarOleo(25, 5, 0)).toBe(20);
    expect(trocarOleo(3, 5, 0)).toBe(0);
    expect(trocarOleo(98, 0, 9)).toBe(100);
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
