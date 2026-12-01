/**
 * Trilha procedural e ambiente (src/audio/musica.ts, data/som.json).
 */
import { describe, it, expect } from 'vitest';
import { escolherEstilo, escolherAmbiente, compasso, SOM } from '../../src/audio/musica';

const semente = (n: number) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

describe('escolha do estilo pela situação', () => {
  it('carnaval toca frevo e São João toca forró', () => {
    expect(escolherEstilo({ festa: 'carnaval' })).toBe('frevo');
    expect(escolherEstilo({ festa: 'sao_joao' })).toBe('forro');
  });
  it('na cadeia não tem trilha', () => { expect(escolherEstilo({ preso: true, festa: 'carnaval' })).toBeNull(); });
  it('aba Rua puxa rap e a noite puxa brega', () => {
    expect(escolherEstilo({ aba: 'rua' })).toBe('rap'); expect(escolherEstilo({ noite: true })).toBe('brega');
  });
  it('sem nada especial, roda os estilos pelo mês', () => {
    const P = SOM.contexto.padrao; expect(escolherEstilo({ mes: 0 })).toBe(P[0]); expect(escolherEstilo({ mes: P.length + 1 })).toBe(P[1]);
  });
});
describe('ambiente', () => {
  it('cadeia, chuva, noite, mar e cidade', () => {
    expect(escolherAmbiente({ preso: true, clima: 'chuva' })).toBe('cadeia');
    expect(escolherAmbiente({ clima: 'temporal' })).toBe('chuva');
    expect(escolherAmbiente({ noite: true })).toBe('noite');
    expect(escolherAmbiente({ perto_do_mar: true })).toBe('mar');
    expect(escolherAmbiente({})).toBe('cidade');
  });
});
describe('compasso', () => {
  it('o mesmo sorteio dá o mesmo compasso e as notas ficam nos 16 passos', () => {
    for (const e of Object.keys(SOM.estilos) as (keyof typeof SOM.estilos)[]) {
      const a = compasso(e, 0, semente(3)), b = compasso(e, 0, semente(3));
      expect(a).toEqual(b); expect(a.length).toBeGreaterThan(4);
      for (const n of a) { expect(n.passo).toBeGreaterThanOrEqual(0); expect(n.passo).toBeLessThan(16); }
    }
  });
  it('a melodia só usa notas da escala do estilo', () => {
    const E = SOM.estilos.forro, raizes = E.acordes.map(a => E.tonica + a);
    for (let n = 0; n < 8; n++) for (const x of compasso('forro', n, semente(n + 1)).filter(x => x.inst === 'melodia')) {
      const raiz = raizes[n % raizes.length]; expect(E.escala).toContain(x.midi! - raiz - 12);
    }
  });
  it('todo estilo tem levada de 16 passos', () => {
    for (const E of Object.values(SOM.estilos)) for (const k of ['bumbo', 'caixa', 'chimbal', 'baixo'] as const) expect(E[k].length).toBe(16);
  });
});
