import { describe, it, expect } from 'vitest';
import { criarMundo, mesMundo, estado, mexerDipl, podeAtacar, resolverCrise, novaFaccao, dissolver, apoiar, comoGang, vontadeGuerra, type Mundo, type GangBase } from '../../src/game/faccoes2';

/** Sorteio com semente (mulberry32), pra simulação sair sempre igual. */
const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const GANGS: Record<string, GangBase> = {
  CM: { n: 'Comando Mangue', s: 'CM', c: '#3ddc84', pow: 60, boss: 'Jacaré', bossN: 'Josué "Jacaré" Ferreira' }, BDM: { n: 'Bonde da Maré', s: 'BDM', c: '#4da3ff', pow: 55, boss: 'Tubarão', bossN: 'Edson "Tubarão" Lima' },
  TDM: { n: 'Tropa do Morro', s: 'TDM', c: '#ff6b6b', pow: 65, boss: 'Caveira', bossN: 'Márcio "Caveira" Souza' }, FL: { n: 'Família Litoral', s: 'FL', c: '#b67cff', pow: 55, boss: 'Madame', bossN: 'Rosângela "Madame" Alves' },
  CA: { n: 'Comando Agreste', s: 'CA', c: '#ff9f43', pow: 58, boss: 'Gibão', bossN: 'Severino "Gibão" Cavalcanti' }, LB: { n: 'Liga do Beberibe', s: 'LB', c: '#00d2d3', pow: 54, boss: 'Sereia', bossN: 'Daiane "Sereia" Batista' },
};

/** Roda o mundo por N meses com um território que muda aos poucos (20 bairros). */
function simular(meses: number, sd = 7): { m: Mundo; noticias: string[]; ms: number } {
  const rnd = semente(sd); const m = criarMundo(GANGS, 0, rnd); const terr: Record<string, number> = { CM: 4, BDM: 3, TDM: 4, FL: 3, CA: 3, LB: 3 }; const noticias: string[] = [];
  const t0 = performance.now();
  for (let mes = 1; mes <= meses; mes++) {
    const vivas = Object.values(m.faccoes).filter(f => f.viva).map(f => f.id);
    for (const g of Object.keys(terr)) if (!m.faccoes[g]?.viva) terr[g] = 0;
    for (const g of vivas) terr[g] ??= 1;
    const guerras: { a: string; b: string }[] = [];
    if (vivas.length > 1 && rnd() < 0.3) { const a = vivas[Math.floor(rnd() * vivas.length)]; const b = vivas.filter(x => x !== a && terr[x] > 0)[0]; if (b && podeAtacar(m, a, b, mes)) { guerras.push({ a, b }); if (rnd() < 0.5) { terr[b]--; terr[a]++; } } }
    noticias.push(...mesMundo(m, { mes, territorios: terr, guerras, operacoes: rnd() < 0.2 ? 1 : 0 }, rnd).map(n => n.t));
  }
  return { m, noticias, ms: performance.now() - t0 };
}

describe('Facções 2.0', () => {
  it('cada facção começa com identidade, fundação, código e linha do tempo', () => {
    const m = criarMundo(GANGS, 0, semente(1));
    for (const f of Object.values(m.faccoes)) { expect(f.historia.length, f.id).toBeGreaterThan(40); expect(f.codigo.length).toBeGreaterThan(1); expect(f.tl.length).toBeGreaterThan(1); expect(f.fundacao).toBeLessThan(2026); }
    expect(m.faccoes.TDM.lider.perfil).toBe('autoritario'); expect(m.faccoes.FL.lider.perfil).toBe('conciliador');
  });
  it('diplomacia começa com a história: Comando Mangue e Bonde da Maré não se bicam', () => {
    const m = criarMundo(GANGS, 0, semente(1)); expect(estado(m, 'CM', 'BDM', 0).id).toBe('hostil'); expect(estado(m, 'CM', 'FL', 0).id).toBe('amizade');
  });
  it('aliança e trégua seguram a guerra', () => {
    const m = criarMundo(GANGS, 0, semente(1)); expect(podeAtacar(m, 'CM', 'FL', 0)).toBe(false); expect(podeAtacar(m, 'CM', 'BDM', 0)).toBe(true);
    m.dipl['BDM|CM'].tregua = 20; expect(podeAtacar(m, 'CM', 'BDM', 5)).toBe(false);
  });
  it('mexer na diplomacia guarda o porquê', () => {
    const m = criarMundo(GANGS, 0, semente(1)); mexerDipl(m, 'CA', 'LB', -30, 3, 'a briga do Canal'); expect(m.dipl['CA|LB'].hist[0].t).toBe('a briga do Canal');
  });
  it('chefe autoritário quer mais guerra que conciliador', () => {
    const m = criarMundo(GANGS, 0, semente(1)); expect(vontadeGuerra(m, 'TDM')).toBeGreaterThan(vontadeGuerra(m, 'FL'));
  });
  it('crise de sucessão termina com alguém no comando ou com o fim da facção; o apoio do jogador pesa', () => {
    const m = criarMundo(GANGS, 0, semente(2)); const f = m.faccoes.LB;
    f.crise = { ate: 0, candidatos: [{ ...f.lider, id: 'X1', vulgo: 'Coruja', status: 'ativo' }, { ...f.lider, id: 'X2', vulgo: 'Pantera', status: 'ativo' }], tipo: 'sucessao' };
    apoiar(m, 'LB', 1); resolverCrise(m, f, 10, () => 0.01); expect(f.crise).toBeNull(); expect(f.viva ? f.lider.vulgo : 'acabou').toBe('Pantera');
  });
  it('organização nova nasce com nome inventado, sem repetir, e brigada com a mãe', () => {
    const m = criarMundo(GANGS, 0, semente(3)); const n = novaFaccao(m, 30, semente(3), m.faccoes.LB); const nova = Object.values(m.faccoes).find(f => f.pai === 'LB')!;
    expect(n.tipo).toBe('nova'); expect(nova.n).not.toBe('Liga do Beberibe'); expect(estado(m, nova.id, 'LB', 30).v).toBeLessThan(-40); expect(comoGang(nova).boss).toBe(nova.lider.vulgo);
  });
  it('dissolvida não volta e fica na linha do tempo', () => {
    const m = criarMundo(GANGS, 0, semente(4)); dissolver(m, m.faccoes.CA, 50, 'teste'); expect(m.faccoes.CA.viva).toBe(false); expect(m.faccoes.CA.tl.at(-1)!.t).toMatch(/Fim/);
  });

  for (const anos of [1, 5, 10, 20, 40]) {
    it(`o mundo aguenta ${anos} ano(s): sem morto voltando, número de facções controlado, rápido`, () => {
      const { m, noticias, ms } = simular(anos * 12, 11 + anos);
      const vivas = Object.values(m.faccoes).filter(f => f.viva);
      expect(vivas.length).toBeGreaterThanOrEqual(1); expect(vivas.length).toBeLessThanOrEqual(9); expect(Object.keys(m.faccoes).length).toBeLessThan(40);
      for (const f of Object.values(m.faccoes)) {
        expect(f.tl.length).toBeLessThanOrEqual(60);
        for (const x of f.ex) if (x.status === 'morto') expect(f.lider.id).not.toBe(x.id);   // morto não volta a mandar
        for (const k of ['estab', 'uniao', 'influencia', 'notoriedade', 'comunidade'] as const) { expect(f[k]).toBeGreaterThanOrEqual(0); expect(f[k]).toBeLessThanOrEqual(100); }
      }
      for (const r of Object.values(m.dipl)) { expect(r.v).toBeGreaterThanOrEqual(-100); expect(r.v).toBeLessThanOrEqual(100); }
      expect(ms).toBeLessThan(anos * 60);
      if (anos >= 20) { expect(noticias.some(t => /assume|provisória|disputa/.test(t))).toBe(true); expect(noticias.some(t => /organização nova|deixa de existir|trégua|rompe|acordo/.test(t))).toBe(true); }
    });
  }
});

describe('Nomes dos chefes', () => {
  it('dois chefes vivos nunca têm o mesmo vulgo, nem em 40 anos', () => {
    const rnd = semente(77); const m = criarMundo(GANGS, 0, rnd); const terr: Record<string, number> = { CM: 4, BDM: 4, TDM: 3, FL: 3, CA: 3, LB: 3 };
    for (let mes = 1; mes <= 480; mes++) {
      mesMundo(m, { mes, territorios: terr, guerras: [], operacoes: 1 }, rnd);
      const vivos = Object.values(m.faccoes).filter(f => f.viva).flatMap(f => f.crise ? f.crise.candidatos.map(c => c.vulgo) : [f.lider.vulgo]);
      expect(new Set(vivos).size, `mês ${mes}: ${vivos.join(', ')}`).toBe(vivos.length);
    }
  });
});
