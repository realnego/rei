/**
 * Expansão romântica: atributos novos parcialmente independentes, 25 interações de romance e 13 do
 * "Clima a dois" (só adultos, com consentimento), saudade, mês e falas. Sem conteúdo explícito.
 */
import { describe, it, expect } from 'vitest';
import { iniciar, amor, INTERACOES, interacao, garantirClima, adultos, liberada, chanceAceitar, interagir, mesClima, fala, CONVITE, TRANSICAO } from '../../src/game/romance';

const novo = (o: Parameters<typeof iniciar>[2] = {}) => garantirClima(iniciar(0, 60, o));
const ctx = { idades: [25, 27], mora: true, casados: true, meses: 24 };

describe('conteúdo', () => {
  it('25 interações de romance e 13 do Clima a dois, cada uma com falas; as do clima com resposta de recusa', () => {
    expect(INTERACOES.filter(i => i.cat === 'romance').length).toBe(25);
    const cl = INTERACOES.filter(i => i.cat === 'clima'); expect(cl.length).toBe(13);
    for (const i of INTERACOES) expect(i.falas.length).toBeGreaterThan(0);
    for (const i of cl) expect(i.recusa?.length ?? 0).toBeGreaterThan(0);
  });
  it('só uma interação abre momento íntimo, e ele é fora de cena (transição com frase, sem descrição)', () => {
    expect(INTERACOES.filter(i => i.intimo).map(i => i.id)).toEqual(['momento_intimo']);
    expect(TRANSICAO.durante.length).toBeGreaterThan(0); expect(TRANSICAO.depois.length).toBeGreaterThan(0);
  });
});

describe('só entre adultos e com consentimento', () => {
  it('Clima a dois some se qualquer um dos dois tiver menos de 18 (ou idade desconhecida)', () => {
    const c = interacao('beijo_apaixonado')!;
    expect(liberada(c, ctx)).toBe(true);
    expect(liberada(c, { ...ctx, idades: [17, 25] })).toBe(false);
    expect(liberada(c, { ...ctx, idades: [25, 16] })).toBe(false);
    expect(liberada(c, { ...ctx, idades: [25, undefined] })).toBe(false);
    expect(adultos()).toBe(false);
  });
  it('requisitos: renovar votos só casados; dormir abraçados só morando junto', () => {
    expect(liberada(interacao('renovar_votos')!, { ...ctx, casados: false })).toBe(false);
    expect(liberada(interacao('dormir_abracados')!, { ...ctx, mora: false, casados: false })).toBe(false);
    expect(liberada(interacao('primeiro_beijo')!, { ...ctx, meses: 1 })).toBe(false);
  });
  it('a outra pessoa pode não topar: nunca é 100%, e fase ruim ou mágoa diminuem a chance', () => {
    const r = novo({ amor: 90, conf: 90 }); r.desejo = 100; r.quimica = 100;
    const c = interacao('momento_intimo')!, p = chanceAceitar(r, c, 100);
    expect(p).toBeLessThan(1);
    const r2 = novo({ amor: 90, conf: 90 }); r2.desejo = 100; r2.quimica = 100; r2.fase = 'crise'; r2.ress = 60;
    expect(chanceAceitar(r2, c, 100)).toBeLessThan(p);
    const m = novo({ amor: 50 }); m.desejo = 40; m.quimica = 40;
    expect(chanceAceitar(m, interacao('sussurrar')!, 50)).toBeGreaterThan(chanceAceitar(m, c, 50));
  });
});

describe('atributos parcialmente independentes', () => {
  it('save antigo ganha os atributos novos a partir dos que já tinha, sem mudar o amor', () => {
    const r = iniciar(0, 60, { amor: 70 }), a = amor(r); garantirClima(r);
    for (const k of ['desejo', 'quimica', 'intim', 'saudade', 'carinho'] as const) expect(typeof r[k]).toBe('number');
    expect(amor(r)).toBe(a);
  });
  it('casal que se ama muito pode estar com pouca intimidade (o amor não cai junto)', () => {
    const r = novo({ amor: 85, conf: 80 }), a = amor(r);
    for (let m = 0; m < 12; m++) mesClima(r, { junto: true, atencao: true, preso: false });
    r.fase = 'rotina'; for (let m = 0; m < 12; m++) mesClima(r, { junto: true, atencao: true, preso: false });
    expect(r.intim).toBeLessThan(20); expect(amor(r)).toBe(a);
  });
  it('atração alta com conexão baixa: desejo sobe, conexão emocional não', () => {
    const r = novo({ amor: 20 }); r.atracao = 95; r.quimica = 90; const ie = r.intimEmoc;
    for (let m = 0; m < 24; m++) mesClima(r, { junto: true, atencao: true, preso: false });
    expect(r.desejo).toBeGreaterThan(70); expect(r.intimEmoc).toBe(ie);
  });
  it('saudade sobe longe (cadeia) e dá mais efeito ao reencontro', () => {
    const r = novo({ amor: 60 }); for (let m = 0; m < 6; m++) mesClima(r, { junto: false, atencao: false, preso: true });
    expect(r.saudade).toBeGreaterThan(50);
    const a = interagir(r, undefined, 'beijo_demorado', 10); const r2 = novo({ amor: 60 }); const b = interagir(r2, undefined, 'beijo_demorado', 10);
    expect(a.mult).toBeGreaterThan(b.mult); expect(r.saudade).toBeLessThan(60);
  });
  it('repetir a mesma coisa rende cada vez menos', () => {
    const r = novo(); const m1 = interagir(r, undefined, 'cafune', 1).mult, m2 = interagir(r, undefined, 'cafune', 1).mult; expect(m2).toBeLessThan(m1);
  });
});

describe('falas', () => {
  it('troca nome, gênero de quem tá contigo e do jogador, e apelido', () => {
    expect(fala('{nome} ficou vermelh{o} e chamou de {apelido}; tô cansad{eu}', { nome: 'Bia', gPar: 'f', gEu: 'm', apelido: 'meu dengo' })).toBe('Bia ficou vermelha e chamou de meu dengo; tô cansado');
    expect(fala(CONVITE.recusar, { nome: 'Léo', gPar: 'm', gEu: 'f' })).toContain('cansada');
  });
});
