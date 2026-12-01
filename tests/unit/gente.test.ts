import { describe, it, expect } from 'vitest';
import { novaGente, novaPessoa, ligarFilho, unir, separar, laco, mexerLaco, parentesco, arvore, lembrar, esmaecer, evoluir, envelhecerPsique, personalidade, rendimento, nivelAmizade, idade, vivo, aversaoCrime, type Gente } from '../../src/game/gente';
import { vidaMes, linhagem, podar } from '../../src/game/vidas';
import { partilhar, elegiveis, descendentesAdultos, podeTransferir, novaGeracao, falaLegado } from '../../src/game/geracoes';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Família pequena: avó, mãe, pai, tu (18), irmã, tia. */
function familia(rnd = semente(1)) {
  const G = novaGente(); const p = (n: string, g: 'm' | 'f', anos: number, o = {}) => novaPessoa(G, { n, g, sn: 'Silva', nasc: -anos * 12, ...o }, rnd);
  const avo = p('Vó Lurdes', 'f', 70), mae = p('Dona Ivone', 'f', 45), pai = p('Seu Zé', 'm', 48), eu = p('Kauã', 'm', 18), irma = p('Maria', 'f', 22), tia = p('Tia Cida', 'f', 50);
  ligarFilho(G, avo.id, mae.id); ligarFilho(G, avo.id, tia.id); for (const f of [eu, irma]) { ligarFilho(G, mae.id, f.id); ligarFilho(G, pai.id, f.id); } unir(G, pai.id, mae.id, 'casamento', -300);
  G.eu = eu.id; eu.protag = { ger: 1, de: 0 }; return { G, avo, mae, pai, eu, irma, tia };
}

describe('Personalidade unificada', () => {
  it('mesmo nome, personalidades diferentes (a semente é a identidade, não o nome)', () => {
    const G = novaGente(); const a = novaPessoa(G, { n: 'Biu', g: 'm', nasc: 0 }, semente(1)), b = novaPessoa(G, { n: 'Biu', g: 'm', nasc: 0 }, semente(2));
    expect(a.id).not.toBe(b.id); expect(JSON.stringify(a.psy)).not.toBe(JSON.stringify(b.psy));
  });
  it('arquétipo antigo vira tempero da personalidade, não sistema separado', () => {
    const t = personalidade(() => 0.5, ['🫣 Tímido']), f = personalidade(() => 0.5, ['💬 Falante']); expect(t.b.E).toBeLessThan(f.b.E); expect(t.arquetipos).toContain('Tímido');
    expect(aversaoCrime(personalidade(() => 0.5, ['religiosa']))).toBeGreaterThan(50);
  });
  it('tem todos os campos pedidos', () => { const q = personalidade(semente(3)); for (const k of ['ie', 'maturidade', 'empatia', 'impulsividade', 'orgulho', 'ambicao', 'paciencia', 'apego', 'conflito', 'comunicacao', 'humor', 'valores', 'insegurancas', 'medos', 'sonhos', 'traumas', 'limites', 'preferencias', 'habitos', 'crencas']) expect(q).toHaveProperty(k); });
  it('evolui devagar com a vida: impulsivo aos 20 fica mais ponderado aos 40, filho amadurece', () => {
    const G = novaGente(); const p = novaPessoa(G, { n: 'Caio', g: 'm', nasc: 0 }, semente(4)); p.psy.impulsividade = 85; const m0 = p.psy.maturidade;
    for (let a = 20; a < 40; a++) envelhecerPsique(p, a * 12); expect(p.psy.impulsividade).toBeLessThan(75); expect(p.psy.maturidade).toBeGreaterThan(m0);
    const i0 = p.psy.impulsividade; evoluir(p, 'filho', 480, () => 0); expect(p.psy.impulsividade).toBeLessThan(i0);
    evoluir(p, 'traicao', 490, () => 0); expect(p.psy.traumas.map(t => t.t)).toContain('a traição');
  });
});

describe('Memórias', () => {
  it('cotidiana some, marcante dura décadas, tudo cabe no teto', () => {
    const G = novaGente(); const p = novaPessoa(G, { n: 'Ana', g: 'f', nasc: 0 }, semente(5));
    lembrar(p, 0, 'tomou um café junto', 'cotidiana'); lembrar(p, 0, 'tu prometeu voltar', 'promessa', 80);
    for (let i = 0; i < 60; i++) lembrar(p, i, `coisa ${i}`, 'cotidiana');
    expect(p.mem.length).toBeLessThanOrEqual(24); esmaecer(p, 180);
    expect(p.mem.map(m => m.t)).toContain('tu prometeu voltar'); expect(p.mem.map(m => m.t)).not.toContain('tomou um café junto'); expect(Object.values(p.resumo!).reduce((a, b) => a + b, 0)).toBeGreaterThan(30);
  });
});

describe('Parentesco e árvore', () => {
  it('nomeia os parentes certos', () => {
    const { G, avo, mae, pai, eu, irma, tia } = familia();
    expect(parentesco(G, eu.id, mae.id)).toBe('mãe'); expect(parentesco(G, eu.id, avo.id)).toBe('avó'); expect(parentesco(G, eu.id, irma.id)).toBe('irmã'); expect(parentesco(G, eu.id, tia.id)).toBe('tia');
    expect(parentesco(G, avo.id, eu.id)).toBe('neto'); expect(parentesco(G, tia.id, eu.id)).toBe('sobrinho'); expect(parentesco(G, eu.id, pai.id)).toBe('pai');
    const esp = novaPessoa(G, { n: 'Bruna', g: 'f', nasc: -240 }, semente(9)); unir(G, eu.id, esp.id, 'casamento', 10); expect(parentesco(G, esp.id, mae.id)).toBe('sogra'); expect(parentesco(G, irma.id, esp.id)).toBe('cunhada');
    const t = arvore(G, eu.id); expect(t.find(x => x.ger === -2)!.ids).toContain(avo.id); expect(t.find(x => x.ger === 0)!.ids).toContain(irma.id);
  });
  it('ex continua sendo ex depois da separação, e o laço guarda ressentimento separado da amizade', () => {
    const { G, eu } = familia(); const b = novaPessoa(G, { n: 'Bia', g: 'f', nasc: -230 }, semente(2)); unir(G, eu.id, b.id, 'namoro', 0); separar(G, eu.id, b.id, 30);
    expect(parentesco(G, eu.id, b.id)).toBe('ex'); const l = mexerLaco(G, eu.id, b.id, { ress: 40, amiz: 10 }, 30); expect(l.ress).toBeGreaterThanOrEqual(40); expect(l.amiz).toBeGreaterThan(0);
    expect(nivelAmizade({ ...l, amiz: 80 }, 30)).toBe('Melhor amigo'); expect(nivelAmizade({ ...l, amiz: 50, desde: 0 }, 200)).toBe('Amizade de longa data');
  });
  it('repetir a mesma ação rende cada vez menos (sem relação infinita)', () => {
    const G = novaGente(); const r = [0, 0, 0, 0, 0, 0].map(() => rendimento(G, 'flores:x', 10)); expect(r[0]).toBe(1); expect(r[5]).toBe(0); expect(rendimento(G, 'flores:x', 40)).toBe(1);
  });
});

describe('Herança (Código Civil simplificado)', () => {
  it('cônjuge fica com a meação e concorre nos particulares; filhos dividem igual; crime não entra', () => {
    const { G, mae, pai, eu, irma } = familia(); const P = partilhar(G, pai.id, [{ n: 'casa', v: 200000, tipo: 'imovel' }, { n: 'dinheiro do corre', v: 50000, tipo: 'dinheiro', ilicito: true }], 0, 0, { fracComum: 1 });
    expect(P.ilicitoFora).toBe(50000); expect(P.meacao).toEqual({ id: mae.id, v: 100000 });
    const v = (id: string) => P.partes.filter(x => x.id === id).reduce((a, x) => a + x.v + x.itcmd, 0);
    expect(v(eu.id)).toBe(v(irma.id)); expect(Math.round(v(eu.id) + v(irma.id) + v(mae.id) + P.meacao!.v)).toBe(200000);
  });
  it('dívida maior que a herança: ninguém herda e ninguém paga o resto', () => { const { G, pai } = familia(); const P = partilhar(G, pai.id, [{ n: 'carro', v: 30000, tipo: 'veiculo' }], 90000, 0); expect(P.liquido).toBe(0); expect(P.regras.join(' ')).toMatch(/1\.792/); });
  it('neto herda no lugar do filho que já morreu; renúncia passa a parte pros outros', () => {
    const { G, pai, eu, irma } = familia(); const neto = novaPessoa(G, { n: 'Davi', g: 'm', nasc: -24 }, semente(3)); ligarFilho(G, irma.id, neto.id); irma.status = 'morto'; G.p[pai.conj!].status = 'morto';
    const P = partilhar(G, pai.id, [{ n: 'casa', v: 100000, tipo: 'imovel' }], 0, 0); expect(P.partes.map(x => x.id).sort()).toEqual([eu.id, neto.id].sort());
    const R = partilhar(G, pai.id, [{ n: 'casa', v: 100000, tipo: 'imovel' }], 0, 0, { renuncias: [eu.id] }); expect(R.partes.map(x => x.id)).toEqual([neto.id]);
  });
});

describe('Gerações: 10, 50, 100 e 200 anos', () => {
  for (const anos of [10, 50, 100, 200]) it(`${anos} anos: família cresce, gente morre, protagonistas se sucedem, nada cresce sem fim`, () => {
    const rnd = semente(anos); const { G, eu } = familia(rnd); const esp = novaPessoa(G, { n: 'Bruna', g: 'f', nasc: -240, sn: 'Lima' }, rnd); unir(G, eu.id, esp.id, 'casamento', 0);
    let trocas = 0; const t0 = performance.now(); const mortos = new Set<string>();
    for (let mes = 1; mes <= anos * 12; mes++) {
      // o protagonista tem filhos com a parceira enquanto dá (o jogo faz isso pelo jogador)
      const E = G.p[G.eu]; const c = E.conj && G.p[E.conj];
      if (c && vivo(c) && E.filhos.length < 3 && rnd() < 0.012) { const mae = E.g === 'f' ? E : c; if (idade(mae, mes) >= 19 && idade(mae, mes) <= 43) { const g = rnd() < 0.5 ? 'm' : 'f'; const k = novaPessoa(G, { n: 'Filho ' + mes, g, sn: E.sn, nasc: mes, mora: 'pais' }, rnd); ligarFilho(G, E.id, k.id); ligarFilho(G, c.id, k.id); } }
      if (E.conj == null && idade(E, mes) < 50 && rnd() < 0.02) { const q = novaPessoa(G, { n: 'Par ' + mes, g: E.g === 'm' ? 'f' : 'm', nasc: E.nasc + 24, sn: 'X' }, rnd); unir(G, E.id, q.id, 'casamento', mes); }
      for (const f of vidaMes(G, mes, rnd, [G.eu, ...E.filhos.filter(f => idade(G.p[f], mes) < 18)])) if (f.tipo === 'morte') { expect(mortos.has(f.ids[0])).toBe(false); mortos.add(f.ids[0]); }
      // morte do protagonista (o jogo decide isso; aqui: aos 75)
      if (idade(E, mes) >= 75) { E.status = 'morto'; E.morte = mes; const el = elegiveis(G, E.id, mes); if (!el.length) break; novaGeracao(G, E.id, el[0].p.id, mes, 'morte', 50); trocas++; }
    }
    const P = Object.values(G.p); const ms = performance.now() - t0;
    for (const p of P) { for (const f of p.filhos) { const F = G.p[f]; expect(F.nasc).toBeGreaterThan(p.nasc + 12 * 12); } if (p.status === 'morto') expect(p.morte).toBeDefined(); }
    expect(P.length).toBeLessThan(500); expect(JSON.stringify(G).length).toBeLessThan(1_500_000); expect(ms).toBeLessThan(anos * 60);
    if (anos >= 100) { expect(trocas).toBeGreaterThanOrEqual(1); expect(G.ger).toBe(trocas + 1); const protas = P.filter(p => p.protag); expect(protas.length).toBe(trocas + 1); for (const x of protas) expect(G.p[x.id]).toBeTruthy(); }
    if (anos >= 50) expect(G.cronica.some(c => c.tipo === 'nascimento')).toBe(true);
    expect(linhagem(G).has(G.eu)).toBe(true);
  });
  it('passar o bastão exige idade e descendente adulto; a fala do legado cita o antepassado', () => {
    const { G, eu } = familia(); expect(podeTransferir(G, eu.id, 0).ok).toBe(false);
    const k = novaPessoa(G, { n: 'Lia', g: 'f', sn: 'Silva', nasc: 0 }, semente(8)); ligarFilho(G, eu.id, k.id);
    expect(podeTransferir(G, eu.id, 12 * 40).ok).toBe(true); expect(descendentesAdultos(G, eu.id, 12 * 40).map(x => x.id)).toEqual([k.id]);
    novaGeracao(G, eu.id, k.id, 480, 'bastao', 80); expect(G.eu).toBe(k.id); expect(falaLegado(G, k.id, () => 0)).toMatch(/Kauã|pai/);
    expect(podar(G, 480)).toBeGreaterThanOrEqual(0);
  });
});
