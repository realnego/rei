import { describe, it, expect } from 'vitest';
import { unidadeDe, escolherUnidade, UNIDADES, posicao, consideracao, registrar, fama, podeSerFrente, psicoInicial, psicoMes, precos, consumoMes, coletivosMes, efeitoColetivo, chanceVisita, reintegracao, atividadeAberta, type Prisao2 } from '../../src/game/cadeia2';
import { EVENTOS, HISTORIAS, enriquecer, vidaMes, agentesMes, sortear, agendado, escolher, historiaMes, encaixa, viraExPreso, reencontro, falaDe, type Ctx } from '../../src/game/cadeia-vida';
import { gerarConvivio } from '../../src/game/presos';
import FALAS from '../../data/cadeia_falas.json';

const base = (o: Partial<Prisao2> = {}): Prisao2 => ({ m: 0, left: 60, prep: 10, regime: 'fechado', side: 'CM', uni: 'barro_alto', ...o });
const meio = () => 0.5;
const cvx = () => gerarConvivio({ faccoes: ['CM', 'LB'], side: 'CM', bairros: ['Ibura'], mes: 10 }, Math.random);
const ctx = (o: Partial<Ctx> = {}): Ctx => ({ mes: 10, meses: 6, regime: 'fechado', side: 'CM', posOrdem: 1, libera: () => false, psi: psicoInicial() as unknown as Record<string, number>, familia: true, parceira: true, medio: true, itens: { higiene: 2, comida: 1, artesanato: 1 }, coletivos: [], cel: false, irmao: false, podeFrente: false, visitantes: [{ id: 'mae', n: 'Dona Socorro', rel: 50 }, { id: 'par', n: 'Bruna', rel: 30, parceira: true }], atividades: ['escola'], prep: 20, comport: 60, saude: 80, modMente: 0, unidade: 'Presídio do Barro Alto', grana: 1000, ...o });

describe('Cadeia 2.0: base', () => {
  it('save antigo ganha a unidade nova pelo nome do presídio velho', () => {
    const p = base({ uni: undefined, place: 'Presídio do Mangue' }); expect(unidadeDe(p)).toBe('barro_alto'); expect(p.place).toBe(UNIDADES.barro_alto.n);
  });
  it('semiaberto vai pra colônia; transferência não repete a unidade', () => {
    expect(UNIDADES[escolherUnidade('semiaberto', meio)].regimes).toContain('semiaberto');
    for (let i = 0; i < 10; i++) expect(escolherUnidade('fechado', Math.random, 'barro_alto')).not.toBe('barro_alto');
  });
  it('consideração vem de respeito, tempo e atos; caguetar derruba', () => {
    const p = base({ prep: 10, m: 10 }); const c0 = consideracao(p); registrar(p, 'solid', 3); expect(consideracao(p)).toBeGreaterThan(c0);
    registrar(p, 'lingua'); expect(consideracao(p)).toBeLessThan(c0 + 9 + 1);
  });
  it('a posição sobe com a consideração e frente só com o convite', () => {
    expect(posicao(base({ prep: 0 })).id).toBe('novato'); expect(posicao(base({ prep: 90 })).id).toBe('referencia');
    const p = base({ prep: 90, m: 14 }); expect(podeSerFrente(p, 70)).toBe(true); expect(podeSerFrente(p, 30)).toBe(false);
    p.frente = true; expect(posicao(p).id).toBe('frente');
  });
  it('a fama nasce dos atos: palavra firme some se quebrar a palavra', () => {
    const p = base(); registrar(p, 'palavra', 3); expect(fama(p).map(t => t.id)).toContain('palavra');
    registrar(p, 'quebra'); expect(fama(p).map(t => t.id)).not.toContain('palavra');
    registrar(p, 'lingua'); expect(fama(p).map(t => t.id)).toContain('lingua');
  });
  it('visita derruba a saudade; muito tempo sem visita aumenta', () => {
    const c = { lotacao: 2, rixas: 0, faltaPendente: false, fome: false, semHigiene: false, coletivos: 0, atividades: [], cartas: 0, chapas: 0, conversas: 0, penaAnos: 5, progressaoPerto: false, noticiaRuim: 0, referencia: false };
    const a = base(); a.psi = psicoInicial(); psicoMes(a, { ...c, visitas: 1 }, meio);
    const b = base({ semVisita: 6 }); b.psi = psicoInicial(); psicoMes(b, { ...c, visitas: 0 }, meio);
    expect(a.psi!.saudade).toBeLessThan(b.psi!.saudade);
  });
  it('estresse alto dá insônia; mente no chão dá crise', () => {
    const p = base(); p.psi = { ...psicoInicial(), estresse: 95, mente: 10 };
    const r = psicoMes(p, { lotacao: 3, rixas: 2, faltaPendente: true, fome: true, semHigiene: true, coletivos: 1, atividades: [], visitas: 0, cartas: 0, chapas: 0, conversas: 0, penaAnos: 20, progressaoPerto: false, noticiaRuim: 1, referencia: false }, () => 0.1);
    expect(r.insonia).toBe(true); expect(r.crise).toBe(true); expect(r.semDisposicao).toBe(true);
  });
  it('quem tem posição paga menos na cantina', () => {
    const fixo = () => 0.5; expect(precos(base({ prep: 90 }), {}, fixo).higiene).toBeLessThan(precos(base({ prep: 0 }), {}, fixo).higiene);
  });
  it('sem kit de higiene e com comida ruim, passa necessidade', () => {
    const p = base({ itens: {} }); expect(consumoMes(p, 1)).toEqual({ fome: true, semHigiene: true });
    const q = base({ itens: { higiene: 1, comida: 1 } }); expect(consumoMes(q, 1)).toEqual({ fome: false, semHigiene: false });
  });
  it('São João começa em junho e falta de água encarece a higiene', () => {
    const p = base(); const r = coletivosMes(p, 5, () => 0.99); expect(r.comecou.map(c => c.id)).toContain('sao_joao');
    p.coletivos = [{ id: 'agua', ate: 99 }]; expect((efeitoColetivo(p).preco as Record<string, number>).higiene).toBeGreaterThan(1);
  });
  it('visita suspensa zera a chance de visita e oficina parada fecha a oficina', () => {
    const p = base({ coletivos: [{ id: 'visitas', ate: 99 }, { id: 'oficinas', ate: 99 }] });
    expect(chanceVisita(90, true, false, p)).toBe(0); expect(atividadeAberta(p, 'oficina', () => 0)).toBe(false);
  });
  it('quem ficou muito tempo e se adaptou estranha a rua; curso ajuda no emprego', () => {
    const r = reintegracao({ ...psicoInicial(), adaptacao: 80 }, 60, true, 2); expect(r.estranha).toBe(true); expect(r.emprego).toBeGreaterThan(0.3);
    expect(reintegracao(psicoInicial(), 6, false, 0).estranha).toBe(false);
  });
});

describe('Cadeia 2.0: vida, eventos e histórias', () => {
  it('tem pelo menos 60 eventos que acontecem sozinhos, com raridade, e todo agendado existe', () => {
    const sorteaveis = EVENTOS.filter(e => !e.so_futuro); expect(sorteaveis.length).toBeGreaterThanOrEqual(60);
    for (const e of EVENTOS) { expect(e.op.length, e.id).toBeGreaterThan(0); for (const o of e.op) { const f = (o as { futuro?: { evento: string } }).futuro; if (f) expect(EVENTOS.some(x => x.id === f.evento), f.evento).toBe(true); } }
  });
  it('tem pelo menos 15 histórias, todo capítulo que é chamado existe e toda história tem fim', () => {
    expect(HISTORIAS.length).toBeGreaterThanOrEqual(15);
    for (const h of HISTORIAS) { let temFim = false; for (const c of Object.values(h.caps)) for (const o of c.op as Record<string, unknown>[]) for (const b of [o, o.ok, o.falha] as Record<string, unknown>[]) { if (!b) continue; if (b.vai) expect(h.caps[b.vai as string], `${h.id}:${b.vai}`).toBeTruthy(); if (b.fim) temFim = true; } expect(temFim, h.id).toBe(true); }
  });
  it('100 falas de presos e 50 de agentes', () => {
    const np = Object.values(FALAS.presos).reduce((s, l) => s + l.length, 0) + FALAS.presos_mal.length; const na = Object.values(FALAS.agentes).reduce((s, l) => s + l.length, 0);
    expect(np).toBeGreaterThanOrEqual(100); expect(na).toBeGreaterThanOrEqual(50);
  });
  it('preso ganha objetivo, medo, dinheiro e rotina; e tem fala', () => {
    const cv = cvx(); const x = enriquecer(cv.presos[0]); expect(x.objetivo).toBeTruthy(); expect(x.medo).toBeTruthy(); expect(x.rotina).toBeTruthy(); expect(falaDe(x).length).toBeGreaterThan(3);
  });
  it('os presos criam amizade e rixa entre eles', () => {
    const cv = cvx(); const r = vidaMes(cv, 10, () => 0.01); expect(r.fofocas.length).toBeGreaterThan(0); expect(Object.keys((cv as { par?: object }).par || {}).length).toBe(1);
  });
  it('agente pode ser transferido e chega outro', () => {
    const cv = cvx(); const n0 = cv.guardas.map(g => g.nome); const r = agentesMes(cv, Math.random, true); expect(r.saiu).toBeTruthy(); expect(n0).not.toContain(r.chegou!.nome);
  });
  it('evento respeita o intervalo: não repete no mesmo mês', () => {
    const cv = cvx(); const p = base() as Prisao2 & { evCd?: Record<string, number> }; const c = ctx();
    const i = sortear(p, cv, c, meio)!; expect(i).toBeTruthy(); escolher(p, cv, i, 0, c, meio); expect(p.evCd![i.id]).toBeGreaterThan(c.mes);
    for (let k = 0; k < 30; k++) { const j = sortear(p, cv, c, Math.random); if (j) expect(j.id).not.toBe(i.id); }
  });
  it('evento de São João só em junho', () => {
    const cv = cvx(); const e = EVENTOS.find(x => x.id === 'sao_joao')!;
    expect(encaixa(e.req, cv, ctx({ mes: 10 }), meio)).toBeNull(); expect(encaixa(e.req, cv, ctx({ mes: 17 }), meio)).toBeTruthy();
  });
  it('escolha mexe na mente, na relação, na fama e agenda o futuro', () => {
    const cv = cvx(); const p = base() as Prisao2 & { agenda?: object[]; psi?: Record<string, number> }; p.psi = psicoInicial() as unknown as Record<string, number>;
    const e = EVENTOS.find(x => x.id === 'cozinha')!; const a = cv.presos[0]; const r0 = a.rel;
    escolher(p, cv, { tipo: 'ev', id: e.id, a: a.id, t: '', txt: '', op: e.op }, 1, ctx(), meio);
    expect(a.rel).toBeGreaterThan(r0); expect(p.atos?.solid).toBe(1); expect(p.agenda!.length).toBe(1);
  });
  it('consequência futura não acontece se o preso não tá mais lá', () => {
    const cv = cvx(); expect(agendado('cozinha_volta', { a: 'nao-existe' }, cv, ctx())).toBeNull(); expect(agendado('cozinha_volta', { a: cv.presos[0].id }, cv, ctx())).toBeTruthy();
  });
  it('história começa, anda de capítulo meses depois e fecha se o preso some', () => {
    const cv = cvx(); const p = base() as Prisao2 & { hist?: Record<string, Record<string, unknown>> }; const c = ctx();
    let r = historiaMes(p, cv, c, () => 0.01); expect(r.inst).toBeTruthy(); const id = r.inst!.id;
    const op = r.inst!.op.findIndex(o => (o as { vai?: string }).vai); if (op >= 0) { escolher(p, cv, r.inst!, op, c, () => 0.01); expect(p.hist![id].prox).toBeGreaterThan(c.mes); }
    const quem = p.hist![id].a as string | undefined; if (quem && p.hist![id].cap) { cv.presos = cv.presos.filter(x => x.id !== quem); r = historiaMes(p, cv, { ...c, mes: 99 }, () => 0.99); expect(p.hist![id].cap).toBeNull(); }
  });
  it('amigo que sai pode reencontrar o jogador na rua', () => {
    const cv = cvx(); const x = enriquecer(cv.presos[0]); x.amigo = true; const ex = viraExPreso(x, 10, 'padeiro')!; expect(ex).toBeTruthy();
    const r = reencontro([ex], 20, () => 0.01)!; expect(r.txt).toContain(x.vulgo); expect(r.emprego).toBe(true);
    expect(viraExPreso({ ...enriquecer(cv.presos[1]), rel: 0, amigo: false, contato: false }, 10)).toBeNull();
  });
});
