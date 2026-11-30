import { describe, it, expect } from 'vitest';
import { completar, remir, faltaGrave, podeProgredir, progredir, faltaPraProgredir, podeLivramento, fazerAtividade, virarMes, sortearEvento, resolver, atividadesDisponiveis, EVENTOS, classeComportamento, type Prisao } from '../../src/game/cadeia';

/** Uma prisão nova de 60 meses no fechado, com fração de progressão de 16%. */
const nova = (o: Partial<Prisao> = {}): Prisao => completar({ left: 60, total: 60, m: 0, prep: 10, side: null, ...o, fracProg: o.fracProg ?? 0.16, penaNaDb: o.penaNaDb ?? 60, fracLiv: o.fracLiv ?? 1 / 3 });
const sempre = () => 0, nunca = () => 0.999;

describe('cadeia', () => {
  it('30 dias de remição tiram 1 mês da pena', () => {
    const p = nova(); expect(remir(p, 29)).toBe(0); expect(remir(p, 1)).toBe(1);
    expect(p.left).toBe(59); expect(p.remMeses).toBe(1); expect(p.remDias).toBe(0);
  });

  it('oficina dá 10 dias e gasta um turno, e não repete no mês', () => {
    const p = nova(); const r = fazerAtividade(p, 'oficina', {}, sempre);
    expect('erro' in r).toBe(false); expect(p.remDias).toBe(10); expect(p.turnos).toBe(2);
    expect('erro' in fazerAtividade(p, 'oficina', {}, sempre)).toBe(true);
  });

  it('acabam os turnos depois de três atividades', () => {
    const p = nova(); ['oficina', 'escola', 'malhar'].forEach(a => fazerAtividade(p, a, {}, sempre));
    expect(fazerAtividade(p, 'carta', {}, sempre)).toEqual({ erro: 'Sem tempo esse mês. Passa o mês.' });
  });

  it('virar o mês devolve os turnos', () => {
    const p = nova(); fazerAtividade(p, 'oficina', {}, sempre); p.m = 1; virarMes(p, 1);
    expect(p.turnos).toBe(3); expect(p.feitas).toEqual([]);
  });

  it('falta grave perde 1/3 da remição, reinicia a data-base e regride o semiaberto', () => {
    const p = nova({ m: 20 }); remir(p, 90); p.regime = 'semiaberto'; const antes = p.left;
    const f = faltaGrave(p, 'celular'); expect(f.perdeuMeses).toBe(1); expect(p.left).toBe(antes + 1);
    expect(p.db).toBe(20); expect(p.regime).toBe('fechado'); expect(classeComportamento(p.comport!)).not.toBe('bom');
  });

  it('progride depois da fração e com bom comportamento', () => {
    const p = nova({ comport: 80 }); expect(faltaPraProgredir(p)).toBe(10); expect(podeProgredir(p)).toBe(false);
    p.m = 10; expect(podeProgredir(p)).toBe(true); expect(progredir(p)).toBe('semiaberto');
    p.comport = 50; p.m = 30; expect(podeProgredir(p)).toBe(false);   // comportamento regular não progride
  });

  it('livramento precisa de 12 meses sem falta grave', () => {
    const p = nova({ comport: 90, m: 25, left: 35 }); expect(podeLivramento(p)).toBe(true);
    p.faltas = [{ m: 20, t: 'briga' }]; expect(podeLivramento(p)).toBe(false);
  });

  it('corre da facção só aparece pra quem fechou com uma', () => {
    expect(atividadesDisponiveis(nova()).some(a => a.id === 'corre')).toBe(false);
    expect(atividadesDisponiveis(nova({ side: 'CM' })).some(a => a.id === 'corre')).toBe(true);
  });

  it('corre que dá errado vira falta grave', () => {
    const p = nova({ side: 'CM' }); const r = fazerAtividade(p, 'corre', {}, nunca);
    expect('falta' in r && r.falta).toBeTruthy(); expect(p.faltas!.length).toBe(1);
  });

  it('trabalho externo só no semiaberto', () => {
    expect(atividadesDisponiveis(nova()).some(a => a.id === 'externo')).toBe(false);
    expect(atividadesDisponiveis(nova({ regime: 'semiaberto' })).some(a => a.id === 'externo')).toBe(true);
  });

  it('revista com celular só sorteia pra quem tem celular', () => {
    const sem = nova(); for (let i = 0; i < 50; i++) expect(sortearEvento(sem, {}, () => i / 50)!.id).not.toBe('revista');
  });

  it('ENCCEJA aprovado dá o ensino médio e 133 dias', () => {
    const p = nova(); const ev = EVENTOS.find(e => e.id === 'encceja')!; const r = resolver(p, ev.op[0], sempre);
    expect(r.fx.medio).toBe(true); expect(p.left).toBe(60 - 4);
  });

  it('pagar a dívida cobra o valor certo', () => {
    const p = nova({ divida: 660 }); const ev = EVENTOS.find(e => e.id === 'divida')!; const r = resolver(p, ev.op[0], sempre);
    expect(r.fx.grana).toBe(-660); expect(p.divida).toBe(0);
  });

  it('todo evento tem ao menos uma opção e texto', () => {
    for (const e of EVENTOS) { expect(e.op.length, e.id).toBeGreaterThan(0); expect(e.txt.length, e.id).toBeGreaterThan(20); }
  });
});
