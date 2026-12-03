// Lote 07: Agenda nova. Uma fonte só de compromissos com data, por mês e período; lembretes que entram na central
// sem duplicar o aviso normal; save antigo abre e o save não cresce.
import { describe, it, expect } from 'vitest';
import { montarAgenda, porMes, calendarioMeses, proximaVez, ajustarAgenda, lembrar, podarLembretes, avisosDoMes, idDe, AGENDA, type Compromisso } from '../../src/game/agenda';
import { montarCentral } from '../../src/game/painel';

const L = (mes: number): Compromisso[] => [
  { k: 'niver_par', m: proximaVez(mes, 3), tipo: 'aniversario', t: 'Aniversário de Bia' },
  { k: 'festa', m: proximaVez(mes, 5), tipo: 'festa', t: 'São João no bairro' },
  { k: 'galego', m: mes + 2, tipo: 'conta', t: 'Prazo do Galego' },
  { k: 'velho', m: mes - 1, tipo: 'conta', t: 'Já passou' },
  { k: 'longe', m: mes + 40, tipo: 'festa', t: 'Fora do horizonte' },
  { k: 'galego', m: mes + 2, tipo: 'conta', t: 'Prazo do Galego (repetido)' },
];

describe('agenda', () => {
  it('data que se repete todo ano cai na próxima vez, nunca no passado', () => {
    expect(proximaVez(14, 2)).toBe(14); expect(proximaVez(14, 1)).toBe(25); expect(proximaVez(14, 5)).toBe(17);
  });
  it('só entra o que está no horizonte, sem repetir ocorrência, em ordem de mês, com período e ícone', () => {
    const A = montarAgenda(L(10), 10);
    expect(A.map(a => a.k)).toEqual(['galego', 'niver_par', 'festa'].sort((x, y) => A.find(a => a.k === x)!.m - A.find(a => a.k === y)!.m));
    for (const a of A) { expect(a.per in AGENDA.periodos).toBe(true); expect(a.ic).toBeTruthy(); expect(a.id).toBe(idDe(a)); }
    expect(A.find(a => a.k === 'festa')!.per).toBe('noite'); expect(A.find(a => a.k === 'galego')!.per).toBe('manha');
  });
  it('calendário mostra 12 meses a partir do atual com a contagem de cada um', () => {
    const A = montarAgenda(L(10), 10); const C = calendarioMeses(A, 10);
    expect(C).toHaveLength(12); expect(C[0].m).toBe(10); expect(C.reduce((s, c) => s + c.n, 0)).toBe(A.length);
    expect(porMes(A).every(g => g.itens.every(i => i.m === g.m))).toBe(true);
  });
  it('lembrete no mês usa a mesma chave da central e não chega em dobro', () => {
    const mes = 10; const ag = ajustarAgenda(undefined); const A = montarAgenda(L(mes), mes);
    const g = A.find(a => a.k === 'galego')!; lembrar(ag, g, 0);
    expect(avisosDoMes(ag, A, mes, new Set())).toEqual([]); // ainda não é o mês
    const sem = avisosDoMes(ag, montarAgenda([g], g.m), g.m, new Set()); expect(sem.map(x => x.k)).toEqual(['galego']);
    expect(avisosDoMes(ag, montarAgenda([g], g.m), g.m, new Set(['galego']))).toEqual([]);
    // mesmo se os dois chegassem, a central guarda um por chave
    const C = montarCentral([{ k: 'galego', cat: 'contas', t: 'Galego cobrando', ir: '' }, ...sem], {}, g.m);
    expect(C.grupos.flatMap(x => x.itens).filter(i => i.k === 'galego')).toHaveLength(1);
  });
  it('lembrete um mês antes avisa no mês anterior, uma vez só', () => {
    const ag = ajustarAgenda({}); const A = montarAgenda(L(10), 10); const f = A.find(a => a.k === 'festa')!;
    lembrar(ag, f, 1);
    const av = avisosDoMes(ag, A, f.m - 1, new Set()); expect(av).toHaveLength(1); expect(av[0].k).toBe(`lem_${f.id}`); expect(av[0].t).toContain('Mês que vem');
    expect(avisosDoMes(ag, A, f.m, new Set())).toEqual([]);
    lembrar(ag, f, null); expect(ag.lem).toEqual({});
  });
  it('save antigo sem agenda abre vazio, opção inválida não grava e lembrete vencido sai do save', () => {
    expect(ajustarAgenda(null)).toEqual({ lem: {} }); const ag = ajustarAgenda({ lem: { 'x@3': 0, 'y@20': 1 } });
    lembrar(ag, { id: 'z@30' }, 7); expect(ag.lem['z@30']).toBeUndefined();
    podarLembretes(ag, 10); expect(Object.keys(ag.lem)).toEqual(['y@20']);
    const re = ajustarAgenda(JSON.parse(JSON.stringify(ag))); expect(re).toEqual(ag);
  });
});
