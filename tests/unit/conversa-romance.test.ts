import { describe, it, expect } from 'vitest';
import { novaGente, novaPessoa, laco, lembrar, type Gente } from '../../src/game/gente';
import { conversar, chegada, interesse, ASSUNTOS, JEITOS, CONV } from '../../src/game/conversa';
import { iniciar, agir, ofender, amor, mesRomance, pisoRess, necessidades, ROM } from '../../src/game/romance';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function dupla(sd = 1) { const G = novaGente(); const eu = novaPessoa(G, { n: 'Kauã', g: 'm', nasc: -240 }, semente(sd)); const p = novaPessoa(G, { n: 'Dona Ivone', g: 'f', nasc: -540 }, semente(sd + 1)); G.eu = eu.id; return { G, eu, p }; }
const ctx = (mes = 10, o = {}) => ({ mes, humor: 60, nomeEu: 'Kauã', ...o });

describe('Conversa offline', () => {
  it('tem os 16 assuntos e os 11 jeitos pedidos, com falas', () => {
    expect(ASSUNTOS).toHaveLength(16); expect(JEITOS).toHaveLength(11);
    let n = 0; for (const a of Object.values(CONV.assuntos)) for (const t of Object.values(a.falas)) n += t.length; for (const j of Object.values(CONV.jeitos)) for (const t of Object.values(j.reacoes)) n += t.length;
    expect(n).toBeGreaterThanOrEqual(170);
  });
  it('responde sem chave sobrando e mexe no laço', () => {
    const { G, eu, p } = dupla(); for (const a of ASSUNTOS) for (const j of JEITOS) { const r = conversar(G, eu.id, p, a, j, ctx(), semente(a.length + j.length)); expect(r.fala).not.toMatch(/\{\w+\}|\[o\]/); }
  });
  it('repetir a mesma conversa não dá relação infinita', () => {
    const { G, eu, p } = dupla(2); p.psy.valores = ['familia']; const l = laco(G, eu.id, p.id, 0); l.amiz = 50;
    const ganhos: number[] = []; for (let i = 0; i < 8; i++) { const a = l.amiz; conversar(G, eu.id, p, 'familia', 'elogiar', ctx(10, { humor: 90 }), () => 0.9); ganhos.push(l.amiz - a); }
    expect(ganhos[0]).toBeGreaterThan(0); expect(ganhos[7]).toBeLessThanOrEqual(0); expect(l.amiz).toBeLessThan(70);
  });
  it('brincar com quem tá de luto pega mal; consolar quem tá triste cai bem', () => {
    const { G, eu, p } = dupla(3); const r1 = conversar(G, eu.id, p, 'saudade', 'brincar', ctx(10, { humor: 20, luto: true }), () => 0.5); expect(r1.tom).toBe('neg');
    const r2 = conversar(G, eu.id, p, 'problemas', 'consolar', ctx(11, { humor: 25 }), () => 0.5); expect(r2.tom).not.toBe('neg');
  });
  it('assunto que a pessoa curte rende mais; lembrança em comum aparece na fala', () => {
    const { G, eu, p } = dupla(4); p.psy.valores = ['fe']; expect(interesse(p, 'religiao', laco(G, eu.id, p.id, 0))).toBeGreaterThan(interesse(p, 'futebol', laco(G, eu.id, p.id, 0)));
    lembrar(p, 0, 'o dia em que tu levou ela no hospital', 'marcante', 80, [eu.id]); laco(G, eu.id, p.id, 0).amiz = 80;
    expect(conversar(G, eu.id, p, 'memorias', 'pergunta', ctx(12, { humor: 90 }), () => 0.99).fala).toMatch(/hospital/);
  });
  it('quem faz tempo que não vê fala de saudade ou cobra, pelo jeito de cada um', () => {
    const { G, eu, p } = dupla(5); laco(G, eu.id, p.id, 0); p.psy.apego = 'ansioso'; expect(chegada(G, eu.id, p, 24, 'Kauã', () => 0)).toMatch(/existo/);
    expect(chegada(G, eu.id, p, 3, 'Kauã')).toBeNull();
  });
});

describe('Romance', () => {
  it('flores todo mês perdem o efeito; bate mais com quem gosta de presente', () => {
    const r = iniciar(0, 60, { amor: 60 }); const q = { amor: 'presentes' } as never; const g = [0, 1, 2, 3, 4, 5].map(i => agir(r, q, 'presente', i).mult);
    expect(g[0]).toBe(1.5); expect(g[5]).toBe(0);
    const r2 = iniciar(0, 60, { amor: 60 }); expect(agir(r2, { amor: 'toque' } as never, 'presente', 0).mult).toBe(1);
  });
  it('presente não apaga traição: o ressentimento tem piso que só cai com os anos', () => {
    const r = iniciar(0, 70, { amor: 80 }); ofender(r, 'traicao', 0); const a0 = amor(r);
    for (let i = 0; i < 12; i++) { agir(r, undefined, 'presente', i * 2); agir(r, undefined, 'jantar', i * 2); }
    expect(r.ress).toBeGreaterThanOrEqual(pisoRess(r, 24)); expect(pisoRess(r, 24)).toBeGreaterThan(30); expect(pisoRess(r, 12 * 9)).toBe(0); expect(amor(r)).toBeLessThan(a0 + 30);
  });
  it('fases andam: paixão → conhecimento → estabilidade; abandono leva à crise e à separação', () => {
    const r = iniciar(0, 70, { amor: 40, fase: 'paixao' }); const ok = { atencao: true, preso: false, crime: 0, aversao: 50, casados: true, trampo: true };
    const fases = new Set<string>(); for (let m = 1; m < 30; m++) { mesRomance(r, undefined, { mes: m, ...ok }); fases.add(r.fase); } expect(fases.has('conhecimento')).toBe(true); expect(fases.has('estabilidade')).toBe(true);
    const s = iniciar(0, 40, { amor: 50 }); for (let m = 1; m < 80; m++) mesRomance(s, undefined, { mes: m, ...ok, atencao: false, crime: 80, aversao: 90 }, () => 0.5); expect(['crise', 'separacao']).toContain(s.fase);
  });
  it('cada um tem necessidades diferentes', () => { expect(necessidades({ amor: 'tempo', valores: ['estabilidade'], apego: 'seguro' } as never)).toEqual(['tempo', 'estabilidade']); expect(ROM.convivencia.eventos.length).toBeGreaterThanOrEqual(12); });
});
