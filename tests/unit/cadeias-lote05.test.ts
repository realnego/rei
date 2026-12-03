// Histórias encadeadas do lote 05: duram meses ou anos, lembram da pessoa e param se ela sai da vida do jogador.
import { describe, it, expect } from 'vitest';
import { EVENTOS, sortear, resolver, memoriaNova, type Ctx, type PessoaCtx } from '../../src/game/eventos-mundo';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const amigo: PessoaCtx = { id: 'g7', n: 'Rafa', g: 'm', idade: 30, rel: 'amigo', papel: 'amigo', longe: 0, amiz: 70, ress: 0 };
const ctx = (mes: number, flags: Record<string, unknown> = {}, gente: PessoaCtx[] = [amigo]): Ctx => ({ mes, grana: 9000, rank: 0, membro: false, patrao: false, reps: { comunidade: 50, credibilidade: 40 }, membros: [], moradores: [], bairro: { i: 1, n: 'Casa Amarela' }, flags: { idade: 25, ...flags }, gente });
const NOVAS = ['reforma_mae', 'afilhado_convite', 'emprestimo_parente', 'curso_tecnico', 'horta_comeco', 'amigo_longe', 'saude_idoso'];

describe('Histórias encadeadas do lote 05', () => {
  it('as sete histórias existem e cada uma tem pelo menos três capítulos', () => {
    for (const id of NOVAS) { expect(EVENTOS[id], id).toBeTruthy(); const pre = id.replace(/_(convite|comeco)$/, ''); expect(Object.keys(EVENTOS).filter(k => k.startsWith(pre)).length, id).toBeGreaterThanOrEqual(3); }
  });
  it('afilhado atravessa anos: convite, escola três anos depois e vestibular oito anos mais tarde, com a mesma pessoa', () => {
    const rnd = semente(1); const mem = memoriaNova();
    const r = resolver({ ev: EVENTOS.afilhado_convite, x: amigo, titulo: '', texto: '', ops: [] }, 0, ctx(10), mem, rnd);
    expect(r.fx.flag).toBe('padrinho'); expect(mem.futuros[0]).toMatchObject({ m: 46, id: 'afilhado_escola', x: 'g7' });
    const i = sortear(ctx(46, { padrinho: 1 }), mem, rnd)!; expect(i.ev.id).toBe('afilhado_escola'); expect(i.texto).toContain('Rafa');
    resolver(i, 0, ctx(46, { padrinho: 1 }), mem, rnd); expect(mem.futuros[0]).toMatchObject({ m: 142, id: 'afilhado_enem' });
    const j = sortear(ctx(142, { padrinho: 1 }), mem, rnd)!; expect(j.ev.id).toBe('afilhado_enem');
  });
  it('a história para se a pessoa não tá mais na vida do jogador', () => {
    const rnd = semente(2); const mem = memoriaNova(); resolver({ ev: EVENTOS.afilhado_convite, x: amigo, titulo: '', texto: '', ops: [] }, 0, ctx(10), mem, rnd);
    const i = sortear(ctx(46, { padrinho: 1 }, []), mem, rnd); expect(i?.ev.id).not.toBe('afilhado_escola'); expect(mem.futuros).toHaveLength(0);
  });
});
