// Vitest: vida nos bairros (src/game/bairros.ts), com data/bairros_vida.json.
import { describe, expect, it } from 'vitest';
import D from '../../data/bairros_vida.json';
import MAPA from '../../data/cidade_mapa.json';
import {
  EVENTOS, MORADORES, REGRAS, ZECA, atividadesDe, atividadesRestantes, comDesconto, contarAtividade, conversaRende,
  esquecer, estadoNovo, eventoDoMes, ganharRep, historiaLiberada, marcarVisita, moradoresDe, nivelDe, resolverAtividade,
  resolverEscolha, saudacao, zecaAparece,
} from '../../src/game/bairros';

/** Sorte fixa: devolve os números da lista em ordem, e repete o último. */
const sorte = (...v: number[]) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };

describe('dados', () => {
  it('cada bairro dos eventos, moradores e atividades existe no mapa', () => {
    const mapa = new Set((MAPA.PLACES as { n: string }[]).map(p => p.n));
    for (const v of EVENTOS) expect(mapa.has(v.bairro), v.id).toBe(true);
    for (const [id, m] of Object.entries(MORADORES)) expect(mapa.has(m.bairro), id).toBe(true);
    for (const b of Object.keys(D.bairros)) expect(mapa.has(b), b).toBe(true);
    expect(mapa.has(ZECA.bairro)).toBe(true);
  });

  it('os lugares que o dono pediu têm evento próprio', () => {
    const tem = (b: string) => EVENTOS.some(v => v.bairro === b);
    for (const b of ['Olinda', 'Boa Viagem', 'Recife Antigo', 'Casa Amarela', 'Afogados', 'Água Fria']) expect(tem(b), b).toBe(true);
  });

  it('cada morador tem uma saudação por nível e três partes de história', () => {
    for (const [id, m] of Object.entries(MORADORES)) {
      expect(m.saudacao.length, id).toBe(REGRAS.niveis.length);
      expect(m.historia.length, id).toBe(3);
    }
  });

  it('os ids de eventos e missões do Zeca não se repetem', () => {
    const ids = [...EVENTOS.map(v => v.id), ...ZECA.missoes.map(m => m.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('reputação', () => {
  it('fica entre 0 e 100 e sobe de nível nos mínimos do arquivo', () => {
    let e = ganharRep(estadoNovo(), 'Pina', 250);
    expect(e.rep.Pina).toBe(100);
    e = ganharRep(e, 'Pina', -500);
    expect(e.rep.Pina).toBe(0);
    for (const [k, n] of REGRAS.niveis.entries()) expect(nivelDe(n.min).indice).toBe(k);
    expect(nivelDe(REGRAS.niveis[1].min - 1).indice).toBe(0);
  });

  it('desconto só pra quem é de casa', () => {
    expect(comDesconto(100, 0)).toBe(100);
    const chegado = REGRAS.niveis.find(n => n.desconto > 0)!;
    expect(comDesconto(100, chegado.min)).toBe(Math.round(100 * (1 - chegado.desconto)));
  });

  it('quem some do bairro é esquecido aos poucos, mas não abaixo do piso', () => {
    let e = marcarVisita(ganharRep(estadoNovo(), 'Olinda', 50), 'Olinda', 0);
    e = esquecer(e, REGRAS.meses_longe_para_esquecer - 1);
    expect(e.rep.Olinda).toBe(50);
    e = esquecer(e, REGRAS.meses_longe_para_esquecer);
    expect(e.rep.Olinda).toBe(50 - REGRAS.esquece_por_mes);
    for (let m = 0; m < 200; m++) e = esquecer(e, REGRAS.meses_longe_para_esquecer + m);
    expect(e.rep.Olinda).toBe(REGRAS.piso_esquecer);
  });
});

describe('atividades e conversas', () => {
  it('bairro sem atividade própria usa as gerais', () => {
    expect(atividadesDe('Igarassu')).toEqual(D.atividades_gerais);
    expect(atividadesDe('Olinda').some(a => a.id === 'olinda_tapioca')).toBe(true);
  });

  it('o limite de atividades por mês zera no mês seguinte', () => {
    let e = estadoNovo();
    for (let i = 0; i < REGRAS.atividades_por_mes; i++) e = contarAtividade(e, 5);
    expect(atividadesRestantes(e, 5)).toBe(0);
    expect(atividadesRestantes(e, 6)).toBe(REGRAS.atividades_por_mes);
  });

  it('conversar rende reputação só uma vez no mês com cada morador', () => {
    const e = { ...estadoNovo(), conv: { vava: 3 } };
    expect(conversaRende(e, 'vava', 3)).toBe(false);
    expect(conversaRende(e, 'vava', 4)).toBe(true);
    expect(conversaRende(e, 'socorro', 3)).toBe(true);
  });

  it('o morador se abre mais com quem é de casa', () => {
    const m = MORADORES.vava;
    expect(historiaLiberada(m, 0)).toBe(1);
    expect(historiaLiberada(m, 100)).toBe(3);
    expect(saudacao(m, 0)).not.toBe(saudacao(m, 100));
  });

  it('os moradores pedidos estão nos bairros certos', () => {
    expect(moradoresDe('Pina').map(([id]) => id)).toContain('amaro');
    expect(moradoresDe('Boa Viagem').map(([id]) => id)).toContain('toinho');
    expect(moradoresDe('Nova Descoberta').map(([id]) => id)).toContain('vava');
  });
});

describe('eventos', () => {
  it('evento só do próprio bairro, e não repete antes do prazo', () => {
    const e = estadoNovo();
    for (let k = 0; k < 20; k++) {
      const v = eventoDoMes(e, 'Olinda', 3, sorte(0, k / 20))!;
      expect(v.bairro).toBe('Olinda');
    }
    const v = eventoDoMes(e, 'Pina', 3, sorte(0, 0))!;
    const visto = { ...e, ev: { [v.id]: 3 } };
    for (let k = 0; k < 20; k++) expect(eventoDoMes(visto, 'Pina', 4, sorte(0, k / 20))?.id).not.toBe(v.id);
    expect(eventoDoMes(e, 'Pina', 3, sorte(REGRAS.chance_evento_mes))).toBeNull();
  });

  it('o forró do Sítio Trindade só acontece no São João', () => {
    const ids = (mes: number) => new Set(Array.from({ length: 30 }, (_, k) => eventoDoMes(estadoNovo(), 'Casa Amarela', mes, sorte(0, k / 30))?.id));
    expect(ids(5).has('ca_forro')).toBe(true);
    expect(ids(2).has('ca_forro')).toBe(false);
  });

  it('as missões do Zeca: cimento, o cacau de 50 com a grande, a geladeira e a Sony Lacinho; sem picolé', () => {
    const ids = ZECA.missoes.map(m => m.id);
    expect(ids).toEqual(expect.arrayContaining(['zeca_cimento', 'zeca_grande', 'zeca_geladeira', 'zeca_faixa']));
    expect(ids).not.toContain('zeca_picole');
    expect(ZECA.missoes.find(m => m.id === 'zeca_grande')!.texto).toContain('cacau de 50');
    expect(ZECA.missoes.find(m => m.id === 'zeca_faixa')!.texto).toContain('Sony Lacinho');
  });

  it('o Zeca só aparece em Nova Descoberta, raramente, e não repete missão', () => {
    expect(zecaAparece(estadoNovo(), 'Pina', sorte(0))).toBeNull();
    expect(zecaAparece(estadoNovo(), ZECA.bairro, sorte(ZECA.chance_mes))).toBeNull();
    const m = zecaAparece(estadoNovo(), ZECA.bairro, sorte(0, 0))!;
    expect(m).toBeTruthy();
    const feitas = { ...estadoNovo(), zeca: ZECA.missoes.map(x => x.id) };
    expect(zecaAparece(feitas, ZECA.bairro, sorte(0, 0))).toBeNull();
  });

  it('o risco de nadar além dos arrecifes machuca de verdade', () => {
    const c = EVENTOS.find(v => v.id === 'bv_tubarao')!.escolhas[1];
    const mordida = resolverEscolha(c, sorte(0));
    const seguro = resolverEscolha(c, sorte(0.99));
    expect(mordida.efeito.saude!).toBeLessThan(-20);
    expect(seguro.efeito.saude ?? 0).toBe(0);
    expect(mordida.texto).not.toBe(seguro.texto);
  });

  it('uma escolha com aposta paga ou perde', () => {
    const c = { t: 'Entrar de sócio', grana: -30, aposta: { chance: 0.5, grana: 80, texto: 'deu certo', senao: 'deu errado' } };
    expect(resolverEscolha(c, sorte(0)).efeito.grana).toBe(-30 + 80);
    expect(resolverEscolha(c, sorte(0.99)).efeito.grana).toBe(-30);
  });

  it('jogo ganho alegra, jogo perdido entristece; pescar às vezes rende grana', () => {
    const jogo = atividadesDe('Afogados').find(a => a.tipo === 'jogo')!;
    expect(resolverAtividade(jogo, sorte(0)).efeito.feliz!).toBeGreaterThan(0);
    expect(resolverAtividade(jogo, sorte(0.99)).efeito.feliz!).toBeLessThan(0);
    const pesca = atividadesDe('Pina').find(a => a.tipo === 'pescar')!;
    expect(resolverAtividade(pesca, sorte(0, 0.5)).efeito.grana!).toBeGreaterThan(0);
    expect(resolverAtividade(pesca, sorte(0.99)).efeito.grana).toBe(0);
  });
});
