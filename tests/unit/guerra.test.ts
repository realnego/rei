import { describe, it, expect } from 'vitest';
import { criarQuarteiroes, donoDoBairro, inimigosDoAtaque, custoDaAbordagem, chanceNaMoral, vagasDoBonde, podeIr, tomar, rendaDoMes, recuperar, sortearContraAtaque, defesaAutomatica, ABORDAGENS, REGRAS, type Quarteirao } from '../../src/game/guerra';

const ab = (id: string) => ABORDAGENS.find(a => a.id === id)!;
const q = (o: Partial<Quarteirao> = {}): Quarteirao => ({ id: '0-0', n: 'Beco', dono: 'CM', def: 4, fort: 0, ...o });
const meio = () => 0.5;

describe('guerra por território', () => {
  it('bairro mais perigoso tem mais quarteirões, com nomes diferentes', () => {
    const a = criarQuarteiroes(0, 1, 'CM', 50, meio), b = criarQuarteiroes(1, 5, 'CM', 50, meio);
    expect(b.length).toBeGreaterThan(a.length);
    expect(new Set(b.map(x => x.n)).size).toBe(b.length);
  });

  it('quem tem mais quarteirões manda no bairro; empate fica com quem mandava', () => {
    const qs = [q({ dono: 'EU' }), q({ dono: 'EU' }), q({ dono: 'CM' })];
    expect(donoDoBairro(qs, 'CM')).toBe('EU');
    expect(donoDoBairro([q({ dono: 'EU' }), q({ dono: 'CM' })], 'CM')).toBe('CM');
  });

  it('emboscada encontra menos inimigos que a invasão de frente', () => {
    const quart = q({ def: 6 });
    expect(inimigosDoAtaque(quart, ab('emboscada'), () => 0.9).n).toBeLessThan(inimigosDoAtaque(quart, ab('frente'), () => 0.9).n);
  });

  it('emboscada descoberta vira reforço do inimigo', () => {
    const r = inimigosDoAtaque(q({ def: 6 }), ab('emboscada'), () => 0);
    expect(r.detectado).toBe(true); expect(r.n).toBe(Math.round(6 * 1.3));
  });

  it('laje com atirador põe um defensor a mais e barricada piora a tua chance', () => {
    expect(inimigosDoAtaque(q({ def: 3, fort: 3 }), ab('frente'), meio).n).toBe(4);
    expect(inimigosDoAtaque(q({ fort: 1 }), ab('frente'), meio).acc).toBeGreaterThan(0);
  });

  it('desenrolar fica mais caro e mais difícil com mais defesa', () => {
    expect(custoDaAbordagem(q({ def: 6 }), ab('moral'))).toBeGreaterThan(custoDaAbordagem(q({ def: 2 }), ab('moral')));
    expect(chanceNaMoral(q({ def: 6 }), ab('moral'), 50, 0)).toBeLessThan(chanceNaMoral(q({ def: 2 }), ab('moral'), 50, 0));
  });

  it('o QG dá mais vagas no bonde', () => {
    expect(vagasDoBonde(true)).toBe(vagasDoBonde(false) + REGRAS.bonde.vagas_qg);
  });

  it('ferido e avião não vão pra ação', () => {
    expect(podeIr({ role: 'soldado', hp: 20 })).toBe(false);
    expect(podeIr({ role: 'aviao', hp: 100 })).toBe(false);
    expect(podeIr({ role: 'soldado', hp: 80 })).toBe(true);
  });

  it('tomar o quarteirão muda o dono e derruba uma fortificação', () => {
    const quart = q({ fort: 2 }); tomar(quart, 'EU', 3);
    expect(quart).toMatchObject({ dono: 'EU', def: 3, fort: 1 });
  });

  it('renda conta só os quarteirões do dono', () => {
    const qs = [q({ dono: 'EU' }), q({ dono: 'EU' }), q({ dono: 'CM' })];
    expect(rendaDoMes(qs, 'EU', 3)).toBe(2 * (REGRAS.renda.base + REGRAS.renda.por_perigo * 3));
  });

  it('facção repõe soldado devagar, e o quarteirão do jogador não', () => {
    const qs = [q({ def: 1 }), q({ dono: 'EU', def: 1 })]; recuperar(qs, 3, () => 50);
    expect(qs[0].def).toBe(2); expect(qs[1].def).toBe(1);
  });

  it('sem quarteirão não tem contra-ataque', () => {
    expect(sortearContraAtaque([q()], 'EU', () => 0)).toBeNull();
    expect(sortearContraAtaque([q({ dono: 'EU' })], 'EU', () => 0)).not.toBeNull();
  });

  it('defesa forte segura mais ataques', () => {
    expect(defesaAutomatica(q({ def: 8, fort: 3 }), 2, () => 0.7)).toBe(true);
    expect(defesaAutomatica(q({ def: 1, fort: 0 }), 6, () => 0.7)).toBe(false);
  });
});
