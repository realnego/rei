// Vitest: quem recebe qual imagem do banco de personagens (src/game/arte-escolha.ts).
import { describe, expect, it } from 'vitest';
import { escolherDoBanco, opcoesDeJogador, quadroDoRetrato, type ArteEntrada, type Registro } from '../../src/game/arte-escolha';

const base = { largura: 90, altura: 210, cabeca: [30, 2, 30, 32] as [number, number, number, number] };
const banco = (sexo: 'm' | 'f', idade: 'jovem' | 'adulto' | 'velho', pele: number, jogador = false): ArteEntrada =>
  ({ ...base, arquivo: 'x.png', tipo: 'banco', sexo, idade, pele, jogador });

const reg: Registro = {
  biel: { ...base, arquivo: 'biel.png', tipo: 'fixo' },
  m_jovem_claro: banco('m', 'jovem', 0, true),
  m_jovem_moreno: banco('m', 'jovem', 3, true),
  m_jovem_negro: banco('m', 'jovem', 4),
  f_velha_morena: banco('f', 'velho', 3),
};

describe('escolherDoBanco', () => {
  it('escolhe pelo sexo, pela idade e pela pele mais próxima', () => {
    expect(escolherDoBanco(reg, { sexo: 'm', idade: 'jovem', pele: 0, semente: 'a' })).toBe('m_jovem_claro');
    expect(escolherDoBanco(reg, { sexo: 'm', idade: 'jovem', pele: 5, semente: 'a' })).toBe('m_jovem_negro');
    expect(escolherDoBanco(reg, { sexo: 'f', idade: 'velho', pele: 2, semente: 'a' })).toBe('f_velha_morena');
  });

  it('não usa imagem fixa nem pele a mais de 1 tom; sem nada que sirva, fica no desenho por código', () => {
    expect(escolherDoBanco(reg, { sexo: 'f', idade: 'jovem', pele: 3, semente: 'a' })).toBeNull();
    expect(escolherDoBanco(reg, { sexo: 'f', idade: 'velho', pele: 0, semente: 'a' })).toBeNull();
    expect(escolherDoBanco(reg, { sexo: 'm', idade: 'adulto', semente: 'a' })).toBeNull();
  });

  it('a mesma pessoa recebe sempre a mesma imagem, e pessoas diferentes se espalham entre as que servem', () => {
    const empate: Registro = { a: banco('m', 'jovem', 3), b: banco('m', 'jovem', 3), c: banco('m', 'jovem', 3) };
    const p = { sexo: 'm' as const, idade: 'jovem' as const, pele: 3 };
    expect(escolherDoBanco(empate, { ...p, semente: 'mae#7' })).toBe(escolherDoBanco(empate, { ...p, semente: 'mae#7' }));
    const usadas = new Set(Array.from({ length: 40 }, (_, i) => escolherDoBanco(empate, { ...p, semente: `p${i}` })));
    expect(usadas).toEqual(new Set(['a', 'b', 'c']));
  });
});

describe('opcoesDeJogador', () => {
  it('lista só as do banco marcadas para o jogador, em ordem fixa', () => {
    expect(opcoesDeJogador(reg)).toEqual(['m_jovem_claro', 'm_jovem_moreno']);
  });
});

describe('quadroDoRetrato', () => {
  it('centra na cabeça, com lado mínimo de 48 e um pouco acima do topo', () => {
    const q = quadroDoRetrato(reg.biel);
    expect(q.lado).toBe(52);
    expect(q.x + q.lado / 2).toBeCloseTo(30 + 15, 0);
    expect(q.y).toBe(0);
    expect(quadroDoRetrato({ ...reg.biel, cabeca: [40, 10, 10, 10] }).lado).toBe(48);
  });
});
