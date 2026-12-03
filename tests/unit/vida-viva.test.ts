// Lote 05 (partes 1, 5 e 6): lembrança compartilhada na conversa, NPC que compra e estuda com o próprio dinheiro,
// e acontecimento do bairro que mexe em quem mora nele.
import { describe, it, expect } from 'vitest';
import { novaGente, novaPessoa, lembrar } from '../../src/game/gente';
import { lembranca, CONV } from '../../src/game/conversa';
import { vidaMes } from '../../src/game/vidas';
import { efeitoNoJogador, BM } from '../../src/game/bairros2';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

describe('Lembrança compartilhada', () => {
  it('a pessoa puxa uma memória forte vivida junto, e espera um tempo pra puxar outra', () => {
    const G = novaGente(); const eu = novaPessoa(G, { n: 'Kauã', g: 'm', nasc: -240 }, semente(1)); const p = novaPessoa(G, { n: 'Bia', g: 'f', nasc: -240 }, semente(2)); G.eu = eu.id;
    lembrar(p, 10, 'o forró de São João no Sítio Trindade', 'marcante', 60, [eu.id]);
    const t = lembranca(G, eu.id, p, 20, () => 0); expect(t).toContain('forró de São João');
    expect(lembranca(G, eu.id, p, 20 + CONV.lembranca.intervalo_meses - 1, () => 0)).toBeNull();
  });
  it('não repete a última lembrança e não puxa conversa à toa (cotidiana ou fraca)', () => {
    const G = novaGente(); const eu = novaPessoa(G, { n: 'Kauã', g: 'm', nasc: -240 }, semente(1)); const p = novaPessoa(G, { n: 'Bia', g: 'f', nasc: -240 }, semente(2)); G.eu = eu.id;
    lembrar(p, 1, 'tomou um café junto', 'cotidiana', 0, [eu.id]); lembrar(p, 2, 'uma conversa rápida', 'positiva', 10, [eu.id]);
    expect(lembranca(G, eu.id, p, 30, () => 0)).toBeNull();
    lembrar(p, 3, 'quando tu sumiu no aniversário dela', 'negativa', -50, [eu.id]);
    const a = lembranca(G, eu.id, p, 40, () => 0); expect(a).toContain('sumiu no aniversário');
    expect(lembranca(G, eu.id, p, 60, () => 0)).toBeNull();
  });
});

describe('NPC com vida própria', () => {
  it('quem junta dinheiro compra carro, casa ou faz curso, e só gasta o que tem', () => {
    const G = novaGente(); const rnd = semente(7); G.eu = novaPessoa(G, { n: 'Eu', g: 'm', nasc: -240 }, rnd).id;
    const ricos = Array.from({ length: 60 }, (_, i) => { const p = novaPessoa(G, { n: `P${i}`, g: i % 2 ? 'f' : 'm', nasc: -12 * 35 }, rnd); p.grana = 200000; p.mora = 'aluguel'; p.papel = 'amigo'; p.psy.ambicao = 90; p.psy.b.O = 90; return p; });
    const tipos = new Set<string>();
    for (let m = 0; m < 240; m++) for (const f of vidaMes(G, m, rnd)) tipos.add(f.tipo);
    expect([...tipos].some(t => ['compra_carro', 'casa_propria', 'curso'].includes(t))).toBe(true);
    expect(ricos.every(p => p.grana >= 0)).toBe(true);
  });
});

describe('Bairro que mexe em quem mora', () => {
  it('cada acontecimento com efeito tem texto pro Plantão; desconhecido não faz nada', () => {
    const com = (BM.coletivos as { id: string; jogador?: unknown }[]).filter(c => c.jogador);
    expect(com.length).toBeGreaterThanOrEqual(10);
    for (const c of com) { const J = efeitoNoJogador(c.id)!; expect(J.jt.length).toBeGreaterThan(10); expect(Math.abs(J.grana ?? 0)).toBeLessThan(2000); }
    expect(efeitoNoJogador('nao_existe')).toBeNull(); expect(efeitoNoJogador(undefined)).toBeNull();
  });
});

describe('Muitos NPCs por décadas', () => {
  it('500 pessoas por 20 anos: processa rápido, só quem importa ganha vida detalhada e o registro não explode', () => {
    const G = novaGente(); const rnd = semente(11); const eu = novaPessoa(G, { n: 'Eu', g: 'm', nasc: -240 }, rnd); G.eu = eu.id;
    for (let i = 0; i < 500; i++) { const p = novaPessoa(G, { n: `N${i}`, g: i % 2 ? 'f' : 'm', nasc: -12 * (18 + (i % 50)) }, rnd); p.grana = 5000; if (i < 40) p.papel = 'amigo'; }
    const t0 = performance.now(); for (let m = 0; m < 240; m++) vidaMes(G, m, rnd); const ms = performance.now() - t0;
    expect(ms).toBeLessThan(4000);
    const det = Object.values(G.p).filter(p => p.det).length; expect(det).toBeLessThan(200);
    expect(Object.keys(G.p).length).toBeLessThan(1200); expect(G.cronica.length).toBeLessThanOrEqual(600);
  });
});
