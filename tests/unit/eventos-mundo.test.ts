import { describe, it, expect } from 'vitest';
import { EVENTOS, CHAVES_FX, CHAVES_REQ, sortear, resolver, memoriaNova, chanceDe, type Ctx } from '../../src/game/eventos-mundo';
import { enriquecer, type Membro } from '../../src/game/integrantes';
import { criarCidade, moradoresDe } from '../../src/game/bairros2';
import { totalFalas, falaMembro, falaLider, falaMorador } from '../../src/game/falas';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const membros = (rnd: () => number): Membro[] => ['Biu', 'Neguinho', 'Cida', 'Galego', 'Tonho', 'Preta'].map((n, k) => enriquecer({ id: 'fn' + k, n, age: 22 + k * 5, r: 1 + (k % 5), rel: 40 + k * 6, pers: k === 2 ? '🐍 Traíra' : '😎 Tranquilo' }, 0, rnd));
function ctx(rnd: () => number, o: Partial<Ctx> = {}): Ctx {
  const c = criarCidade(0, rnd);
  return { mes: 5, grana: 5000, rank: 3, membro: true, patrao: false, reps: { rua: 40, confianca: 50, comunidade: 50, notoriedade: 30, credibilidade: 40, influencia: 20, faccao: 50 },
    faccao: { n: 'Comando da Maré', lider: 'Galego', uniao: 30, estab: 50, crise: false, provisorio: false, codigo: ['não mexer com morador'], viva: true, exPreso: true },
    outra: { n: 'Bonde do Morro', tregua: true, rompida: false, crise: false }, membros: membros(rnd), moradores: moradoresDe(c, 7), bairro: { i: 7, n: 'Ibura' },
    territorioRecente: true, flags: { chuva: true, par: 'Joana', emprego: true, egresso: 3, negocio: 'Lava-jato' }, ...o };
}

describe('Conteúdo dos eventos do mundo', () => {
  const lista = Object.values(EVENTOS); const por = (c: string) => lista.filter(e => e.cat === c && !e.so_futuro).length;
  it('tem as quantidades pedidas: 60 de facção, 80 de rua, 15 diplomáticos, 10 de sucessão, 20 de reintegração', () => {
    expect(por('faccao') + por('rua_faccao') + por('territorio')).toBeGreaterThanOrEqual(60);
    expect(por('rua')).toBeGreaterThanOrEqual(80); expect(por('diplomacia')).toBeGreaterThanOrEqual(15); expect(por('sucessao')).toBeGreaterThanOrEqual(10); expect(por('reintegracao')).toBeGreaterThanOrEqual(20);
  });
  it('tem 20 histórias em cadeia, e toda continuação existe', () => {
    const inicios = new Set<string>();
    for (const e of lista) for (const o of e.op) { const fs = [o, o.fx, o.ok, o.falha].filter(Boolean) as Record<string, unknown>[]; for (const f of fs) if (f.futuro) { const id = (f.futuro as { evento: string }).evento; expect(EVENTOS[id], `${e.id} → ${id}`).toBeTruthy(); if (!e.so_futuro) inicios.add(e.id); } }
    expect(inicios.size).toBeGreaterThanOrEqual(20);
    for (const e of lista.filter(x => x.so_futuro)) expect(lista.some(x => x.op.some(o => JSON.stringify(o).includes(`"evento":"${e.id}"`))), e.id).toBe(true);
  });
  it('todo efeito e requisito é conhecido e todo evento tem texto e opção', () => {
    for (const e of lista) {
      expect(e.op.length, e.id).toBeGreaterThan(0); expect(e.t && e.txt, e.id).toBeTruthy();
      for (const k of Object.keys(e.req || {})) expect(CHAVES_REQ, `${e.id} req ${k}`).toContain(k);
      for (const o of e.op) for (const f of [o, o.fx, o.ok, o.falha].filter(Boolean) as Record<string, unknown>[]) for (const k of Object.keys(f)) expect(CHAVES_FX, `${e.id} fx ${k}`).toContain(k);
    }
  });
  it('não tem menor de idade nem passo a passo de crime nos textos', () => {
    const t = JSON.stringify(lista).toLowerCase();
    for (const p of ['adolescente', 'menor de idade', '15 anos', '16 anos', '17 anos', 'como fabricar', 'receita de']) expect(t).not.toContain(p);
  });
  it('evento com criança ou adolescente é só família, escola, lazer ou proteção', () => {
    const menores = lista.filter(e => ['x', 'y'].some(k => { const f = (e.req as Record<string, { idade_max?: number }>)[k]; return f && f.idade_max != null && f.idade_max < 18; }));
    expect(menores.length).toBeGreaterThan(5);
    for (const e of menores) { expect(['filhos', 'familia']).toContain(e.cat); expect(JSON.stringify(e).toLowerCase(), e.id).not.toMatch(/crime|corre\b|facç|olheiro|droga|arma|boca de|tráfico|intim/); }
  });
  it('tem os eventos sociais pedidos: família, filhos, romance, amizade, velhice, legado e conflitos', () => {
    const c = (k: string) => lista.filter(e => e.cat === k && !e.so_futuro).length;
    expect(c('familia') + c('filhos') + c('romance') + c('amizade') + c('velhice') + c('legado') + c('conflito')).toBeGreaterThanOrEqual(130);
    for (const id of ['foto_antiga', 'filho_criou_asas', 'pai_voltou', 'ami_velha_resenha', 'almoco_domingo', 'o_sobrenome', 'ultima_conversa', 'promessa_liberdade', 'leg_conheci_avo', 'vida_diferente']) expect(EVENTOS[id], id).toBeTruthy();
  });
  it('tem pelo menos 200 falas, e as falas saem pelo jeito de cada um', () => {
    expect(totalFalas()).toBeGreaterThanOrEqual(200); const rnd = semente(9); const ms = membros(rnd);
    expect(falaMembro(ms[0], rnd)).toBeTruthy(); expect(falaLider('autoritario', () => 0)).toMatch(/decide/); expect(falaMorador(Object.values(criarCidade(0, rnd).moradores)[0], rnd)).toBeTruthy();
  });
});

describe('Motor de eventos', () => {
  it('sorteia eventos com os papéis preenchidos e sem chave sobrando', () => {
    const rnd = semente(1); const mem = memoriaNova();
    for (let mes = 0; mes < 300; mes++) { const c = ctx(rnd, { mes }); const i = sortear(c, mem, rnd); if (!i) continue; expect(i.titulo + i.texto, i.ev.id).not.toMatch(/\{\w+\}/); expect(i.ops.length).toBe(i.ev.op.length); }
  });
  it('respeita intervalo e evento único', () => {
    const rnd = semente(2); const mem = memoriaNova(); const vistos: Record<string, number[]> = {};
    for (let mes = 0; mes < 400; mes++) { const i = sortear(ctx(rnd, { mes, faccaoMorta: true }), mem, rnd); if (i && !i.futuro) (vistos[i.ev.id] ??= []).push(mes); }
    for (const [id, ms] of Object.entries(vistos)) { const iv = EVENTOS[id].intervalo ?? 12; for (let k = 1; k < ms.length; k++) expect(ms[k] - ms[k - 1], id).toBeGreaterThanOrEqual(iv); if (EVENTOS[id].raridade === 'unico') expect(ms.length).toBe(1); }
  });
  it('quem não é de facção não recebe evento de facção, e quem tá solto não recebe de egresso sem a flag', () => {
    const rnd = semente(3); const mem = memoriaNova();
    for (let mes = 0; mes < 200; mes++) { const i = sortear(ctx(rnd, { mes, membro: false, faccao: undefined, flags: {} }), mem, rnd); if (i) { expect(i.ev.req.membro, i.ev.id).toBeFalsy(); expect(i.ev.cat).not.toBe('reintegracao'); } }
  });
  it('custo bloqueia a opção quando falta dinheiro e é descontado quando escolhe', () => {
    const rnd = semente(4); const c = ctx(rnd, { grana: 10, mes: 5 }); const mem = memoriaNova();
    const ev = EVENTOS.sao_joao_bairro; const inst = { ev, titulo: ev.t, texto: ev.txt, ops: ev.op.map(o => ({ t: o.t, pode: c.grana >= ((o.custo as number) || 0) })) };
    expect(inst.ops[0].pode).toBe(false); expect(inst.ops[2].pode).toBe(true);
    const r = resolver(inst, 0, { ...c, grana: 999 }, mem, rnd); expect(r.fx.grana).toBe(-80); expect(r.fx.humor).toBe(20);
  });
  it('a desconfiança depende da lealdade escondida, não da sorte', () => {
    const rnd = semente(5); const c = ctx(rnd); const mem = memoriaNova(); const ev = EVENTOS.desconfianca_resultado;
    const fiel = c.membros[0]; fiel.leal = 80; const fiel2 = c.membros[1]; fiel2.leal = 10;
    expect(resolver({ ev, p: fiel, titulo: '', texto: '', ops: [] }, 0, c, mem, () => 0.99).sucesso).toBe(true);
    expect(resolver({ ev, p: fiel2, titulo: '', texto: '', ops: [] }, 0, c, mem, () => 0.01).sucesso).toBe(false);
  });
  it('a escolha mexe na relação do integrante e agenda a continuação da história', () => {
    const rnd = semente(6); const c = ctx(rnd, { mes: 10 }); const mem = memoriaNova(); const p = c.membros[3]; const amiz = p.amiz!;
    resolver({ ev: EVENTOS.integrante_negocio, p, titulo: '', texto: '', ops: [] }, 0, c, mem, rnd);
    expect(p.amiz!).toBeGreaterThan(amiz); expect(mem.futuros[0]).toMatchObject({ m: 16, id: 'integrante_negocio_volta', p: p.id });
    const i = sortear({ ...c, mes: 16 }, mem, rnd)!; expect(i.ev.id).toBe('integrante_negocio_volta'); expect(i.texto).toContain(p.n);
  });
  it('a história para se a pessoa já não tá na área', () => {
    const rnd = semente(7); const c = ctx(rnd, { mes: 10 }); const mem = memoriaNova(); const p = c.membros[3];
    resolver({ ev: EVENTOS.integrante_negocio, p, titulo: '', texto: '', ops: [] }, 0, c, mem, rnd); p.status = 'morto';
    const i = sortear({ ...c, mes: 16 }, mem, rnd); expect(i?.ev.id).not.toBe('integrante_negocio_volta'); expect(mem.futuros).toHaveLength(0);
  });
  it('chance cresce com a reputação e fica entre 5% e 95%', () => {
    const c = ctx(semente(8)); expect(chanceDe({ base: 0.5, influencia: 0.01 }, { ...c, reps: { influencia: 90 } })).toBe(0.95); expect(chanceDe({ base: 0.5, influencia: 0.004 }, { ...c, reps: { influencia: 10 } })).toBeCloseTo(0.54);
  });
});
