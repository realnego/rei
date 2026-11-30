import { describe, it, expect } from 'vitest';
import { dosar, sentenciar, regimeInicial, fracaoProgressao, fracaoLivramento, numeroProcesso, processoValido, anosEMeses, CRIMES } from '../../src/game/penal';

describe('código penal', () => {
  it('pena de réu primário sem nada contra fica no mínimo da lei', () => {
    expect(dosar('trafico').definitiva).toBe(60);   // 5 anos
    expect(dosar('hom').definitiva).toBe(72);       // 6 anos
  });

  it('cada circunstância judicial ruim sobe 1/8 do intervalo', () => {
    const d = dosar('hom', { antecedentes: true, covardia: true });
    expect(d.base).toBe(72 + 2 * Math.round((240 - 72) / 8));
  });

  it('atenuante não desce abaixo do mínimo (Súmula 231)', () => {
    const d = dosar('trafico', { menor21: true, confessou: true });
    expect(d.provisoria).toBe(60);
  });

  it('reincidência aumenta 1/6 na segunda fase', () => {
    expect(dosar('roubo', { reincidente: true }).provisoria).toBe(48 + 8);
  });

  it('roubo com arma de fogo aumenta 2/3 na terceira fase', () => {
    const d = dosar('roubo', { arma: true });
    expect(d.definitiva).toBe(48 + Math.round(48 * 0.667));
  });

  it('tráfico privilegiado cai 2/3 e pode ficar abaixo do mínimo', () => {
    expect(dosar('trafico', { privilegiado: true }).definitiva).toBe(60 - Math.round(60 * 0.667));
  });

  it('homicídio soma uma pena por vítima', () => {
    const d = dosar('hom_q', { vezes: 3 });
    expect(d.total).toBe(d.definitiva * 3);
  });

  it('regime segue o art. 33 e o reincidente sobe um degrau', () => {
    expect(regimeInicial(97)).toBe('fechado');
    expect(regimeInicial(96)).toBe('semiaberto');
    expect(regimeInicial(48)).toBe('aberto');
    expect(regimeInicial(48, true)).toBe('semiaberto');
    expect(regimeInicial(60, true)).toBe('fechado');
  });

  it('progressão usa a pior condenação (LEP art. 112)', () => {
    expect(fracaoProgressao(['porte'])).toBe(0.16);
    expect(fracaoProgressao(['porte', 'roubo'])).toBe(0.25);
    expect(fracaoProgressao(['trafico'])).toBe(0.4);
    expect(fracaoProgressao(['hom_q'])).toBe(0.5);
    expect(fracaoProgressao(['hom_q'], true)).toBe(0.7);
  });

  it('hediondo com morte não tem livramento condicional', () => {
    expect(fracaoLivramento(['pol'], 200)).toBeNull();
    expect(fracaoLivramento(['trafico'], 60)).toBeCloseTo(2 / 3, 3);
    expect(fracaoLivramento(['porte'], 12)).toBeNull();   // menos de 2 anos
  });

  it('pena curta sem violência vira prestação de serviços', () => {
    const s = sentenciar([{ tipo: 'porte' }]);
    expect(s.alternativa).toBe(true);
    expect(sentenciar([{ tipo: 'porte' }], { reincidente: true }).alternativa).toBe(false);
    expect(sentenciar([{ tipo: 'resist' }]).alternativa).toBe(false);   // teve violência
  });

  it('concurso material soma, mas só cumpre até 40 anos', () => {
    const s = sentenciar([{ tipo: 'pol', circ: { vezes: 3, execucao: true } }, { tipo: 'trafico' }]);
    expect(s.total).toBeGreaterThan(480);
    expect(s.cumprir).toBe(480);
    expect(s.regime).toBe('fechado');
  });

  it('número de processo sai no padrão do CNJ com dígito válido', () => {
    const n = numeroProcesso(123456, 2027);
    expect(n).toMatch(/^0123456-\d{2}\.2027\.8\.17\.0001$/);
    expect(processoValido(n)).toBe(true);
    expect(processoValido(n.replace('0123456', '0123457'))).toBe(false);
  });

  it('escreve a pena em anos e meses', () => {
    expect(anosEMeses(40)).toBe('3 anos e 4 meses');
    expect(anosEMeses(12)).toBe('1 ano');
    expect(anosEMeses(1)).toBe('1 mês');
  });

  it('todo crime tem artigo e pena mínima menor que a máxima', () => {
    for (const [k, T] of Object.entries(CRIMES)) { expect(T.artigo, k).toMatch(/Art\./); expect(T.min_anos, k).toBeLessThan(T.max_anos); }
  });
});
