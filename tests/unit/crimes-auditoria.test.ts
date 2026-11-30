// Auditoria: todo crime que o jogo registra existe no código penal, e toda ação criminosa ligada
// nos gatilhos aponta pra um crime e uma função que existem. Lê o código do jogo como texto.
import { describe, it, expect } from 'vitest';
import fonte from '../../src/main.ts?raw';
import { CRIMES, GATILHOS, VARAS, dosar } from '../../src/game/penal';

describe('auditoria dos crimes', () => {
  it('todo addCrime e contCrime do jogo usa um crime do código penal', () => {
    const usados = new Set([...fonte.matchAll(/(?:addCrime|contCrime)\('([a-z_]+)'/g)].map(m => m[1]));
    expect(usados.size).toBeGreaterThan(5);
    for (const c of usados) expect(CRIMES[c], c).toBeTruthy();
  });

  it('todo gatilho aponta pra crime que existe e pra função que existe no jogo', () => {
    for (const g of GATILHOS.acoes) {
      expect(CRIMES[g.crime], `${g.fn}:${g.acao}`).toBeTruthy();
      expect(fonte.includes(`function ${g.fn}(`), g.fn).toBe(true);
      if (g.acao) expect(fonte.includes(`'${g.acao}'`) || fonte.includes(` ${g.acao}:{`), `${g.fn}:${g.acao}`).toBe(true);
    }
    for (const g of [...GATILHOS.mensais, ...GATILHOS.eventos, ...GATILHOS.combates]) expect(CRIMES[g.crime], g.crime).toBeTruthy();
  });

  it('as ações criminosas conhecidas do jogo estão todas ligadas', () => {
    const ligadas = new Set(GATILHOS.acoes.map(g => `${g.fn}:${g.acao ?? '*'}`));
    for (const k of ['corre2:cigarro', 'corre2:caca', 'corre:banca', 'corre:frete', 'spAct:caixa2', 'spAct:sentenca', 'spAct:engavetar', 'spAct:mala', 'spAct:carga', 'copAct:blitz', 'npcAct:arrego', 'patraoAct:arrego', 'sellWeapon:*', 'prisonOut:fuga'])
      expect(ligadas.has(k), k).toBe(true);
    expect(GATILHOS.eventos.some(e => e.opcao === 'Desenrolar')).toBe(true);
  });

  it('todo crime tem vara e dá pra calcular a pena', () => {
    for (const [k, T] of Object.entries(CRIMES)) { expect(VARAS[T.vara], k).toBeTruthy(); expect(dosar(k).definitiva, k).toBeGreaterThan(0); }
  });
});
