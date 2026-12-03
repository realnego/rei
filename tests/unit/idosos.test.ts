/**
 * Lote 04A — corpos idosos: mesmo molde do adulto (todas as roupas servem), escolha do corpo pela idade,
 * rugas em 3 níveis alternativos (uma camada por vez) e adultos intactos.
 */
import { describe, it, expect } from 'vitest';
import { visualDe } from '../../src/arte/v2/traduzir';
import { corpoPara, compativel, type Manifesto } from '../../src/arte/v2/regras';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const M = MANIFESTO as unknown as Manifesto;
const roupas = Object.keys(M.itens).filter(id => ['roupa_cima', 'roupa_baixo', 'jaqueta', 'calcado', 'corrente', 'relogio', 'chapeu'].includes(M.itens[id].slot) && M.itens[id].estado !== 'arquivado');

describe('corpos idosos', () => {
  it('60 a 110 anos usam o corpo idoso; 18 a 59 continuam no adulto', () => {
    for (const [sx, s] of [['m', 'masc'], ['f', 'fem']] as const) {
      expect(corpoPara(M, sx, 59, 'x')).toBe(`${s}_padrao_adulto`);
      for (const a of [60, 75, 110]) expect(corpoPara(M, sx, a, 'x')).toBe(`${s}_padrao_idoso`);
    }
  });
  it('mesmo molde, âncoras, medidas e retrato do adulto', () => {
    for (const s of ['masc', 'fem']) { const a = M.corpos[`${s}_padrao_adulto`], i = M.corpos[`${s}_padrao_idoso`];
      expect(i.molde).toBe(a.molde); expect(i.ancoras).toEqual(a.ancoras); expect(i.medidas).toEqual(a.medidas); expect(i.retrato).toEqual(a.retrato); expect(Object.keys(i.mascaras!).sort()).toEqual(Object.keys(a.mascaras!).sort()); }
  });
  it('toda roupa, calçado e acessório que serve no adulto serve no idoso', () => {
    for (const s of ['masc', 'fem']) for (const id of roupas) expect(compativel(M, id, `${s}_padrao_idoso`, 70), id).toBe(compativel(M, id, `${s}_padrao_adulto`, 40));
  });
  it('rugas: nenhuma antes dos 45, leves, marcadas e de idoso; sempre uma camada só', () => {
    const r = (sx: string, a: number) => visualDe(M, { g: sx, sk: 2, ageV: a, n: 'p' + sx })!.itens.idade_rosto ?? null;
    for (const sx of ['m', 'f']) { const s = sx === 'm' ? 'masc' : 'fem';
      expect(r(sx, 40)).toBeNull(); expect(r(sx, 48)).toBe(`rugas_leves_${s}`); expect(r(sx, 56)).toBe(`rugas_marcadas_${s}`); expect(r(sx, 70)).toBe(`rugas_idoso_${s}`); }
    const v = visualDe(M, { g: 'm', sk: 2, ageV: 80, n: 'z' })!; expect(Object.values(v.itens).filter(id => id.startsWith('rugas_')).length).toBe(1);
  });
  it('quem o jogo antigo marcava como velho (sem idade exata) também vai pro corpo novo', () => {
    expect(visualDe(M, { g: 'f', sk: 3, old: true, n: 'vo' })!.corpo).toBe('fem_padrao_idoso');
  });
  it('bebê (0 a 2) continua sem corpo novo; criança já tem (lote 04B)', () => {
    expect(visualDe(M, { g: 'm', sk: 2, kidA: 1 })).toBeNull(); expect(visualDe(M, { g: 'm', sk: 2, kidA: 8 })!.corpo).toBe('crianca_m');
  });
});
