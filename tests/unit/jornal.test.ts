import { describe, it, expect } from 'vitest';
import { montarEdicao, categoria, limpar, JORNAL } from '../../src/game/jornal';

const fixo = () => 0;

describe('jornal policial do mês', () => {
  it('limpa o emoji e capitaliza', () => {
    expect(limpar('🏴 a CM toma Peixinhos da LB.')).toBe('A CM toma Peixinhos da LB.');
  });

  it('classifica a notícia pelo assunto', () => {
    expect(categoria('João foi preso em Boa Viagem').id).toBe('policia');
    expect(categoria('A CM toma Peixinhos da LB').id).toBe('guerra');
    expect(categoria('Fuga em massa do Presídio do Mangue').id).toBe('cadeia');
    expect(categoria('Chegou muito Bala na cidade. Preço despencou.').id).toBe('economia');
  });

  it('junta crimes do mesmo tipo no mesmo bairro numa manchete só', () => {
    const e = montarEdicao('Fev/2026', [], [{ tp: 'hom', k: 1, bairro: 'Peixinhos' }, { tp: 'hom', k: 2, bairro: 'Peixinhos' }], { nome: 'Kauã' }, fixo);
    expect(e.materias).toHaveLength(1);
    expect(e.materias[0].manchete).toContain('3 morto');
    expect(e.materias[0].manchete).toContain('Peixinhos');
  });

  it('não repete a mesma notícia e respeita o limite da edição', () => {
    const ns = Array.from({ length: 20 }, (_, i) => `Notícia ${i}`).concat(['Notícia 1']);
    const e = montarEdicao('Fev/2026', ns, [], { nome: 'Kauã' }, fixo);
    expect(e.materias.length).toBe(JORNAL.max_materias);
    expect(new Set(e.materias.map(m => m.manchete)).size).toBe(e.materias.length);
  });

  it('polícia e sangue abrem o programa', () => {
    const e = montarEdicao('Fev/2026', ['Chegou muito Bala na cidade. Preço despencou.', 'Fulano foi preso no Ibura'], [], { nome: 'Kauã' }, fixo);
    expect(e.materias[0].cat).toBe('policia');
  });

  it('o apresentador fala o nome do jogador foragido', () => {
    expect(montarEdicao('Fev/2026', [], [], { nome: 'Kauã', foragido: true }, fixo).destaque).toContain('Kauã');
    expect(montarEdicao('Fev/2026', [], [], { nome: 'Kauã' }, fixo).destaque).toBeUndefined();
  });
});
