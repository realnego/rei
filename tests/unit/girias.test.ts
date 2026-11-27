// Vitest: as gírias do Recife (src/game/girias.ts).
import { describe, expect, it } from 'vitest';
import G from '../../data/girias.json';
import { escama, glossarioParaRoteiro, liso, proxima } from '../../src/game/girias';

describe('glossarioParaRoteiro', () => {
  it('ensina cada gíria com o significado', () => {
    const r = glossarioParaRoteiro();
    expect(r).toContain('liso = sem grana');
    expect(r).toContain('gerar = traficar');
  });

  it('ensina excama: quem anda chique e no óleo tá andando na escama', () => {
    const r = glossarioParaRoteiro();
    expect(r).toMatch(/excama[^=]*= [^;]*chique[^;]*óleo/);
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

  it('quem entra na escama ouve uma frase de excama, em rodízio', () => {
    const vistas = G.na_escama.map(() => escama());
    expect(new Set(vistas)).toEqual(new Set(G.na_escama));
    for (const f of vistas) expect(f.toLowerCase()).toMatch(/escama|excama/);
  });

  it('cada lista tem o seu próprio rodízio', () => {
    expect(proxima(['a', 'b'], 'x')).toBe('a');
    expect(proxima(['c', 'd'], 'y')).toBe('c');
    expect(proxima(['a', 'b'], 'x')).toBe('b');
  });
});
