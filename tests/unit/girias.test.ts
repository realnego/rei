// Vitest: as gírias do Recife (src/game/girias.ts).
import { describe, expect, it } from 'vitest';
import G from '../../data/girias.json';
import { glossarioParaRoteiro, liso, proxima } from '../../src/game/girias';

describe('glossarioParaRoteiro', () => {
  it('ensina cada gíria com o significado', () => {
    const r = glossarioParaRoteiro();
    expect(r).toContain('liso = sem grana');
    expect(r).toContain('gerar = traficar');
  });

  it('deixa de fora a gíria que ainda não tem significado', () => {
    expect(glossarioParaRoteiro({ massa: 'muito bom', excama: null })).not.toContain('excama');
    expect(glossarioParaRoteiro({ excama: null })).toBe('');
  });
});

describe('frases em rodízio', () => {
  it('passa por todas as frases sem sorteio e recomeça', () => {
    const vistas = G.sem_grana.map(() => liso());
    expect(new Set(vistas)).toEqual(new Set(G.sem_grana));
    expect(liso()).toBe(vistas[0]);
  });

  it('cada lista tem o seu próprio rodízio', () => {
    expect(proxima(['a', 'b'], 'x')).toBe('a');
    expect(proxima(['c', 'd'], 'y')).toBe('c');
    expect(proxima(['a', 'b'], 'x')).toBe('b');
  });
});
