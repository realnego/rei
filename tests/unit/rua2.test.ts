import { describe, it, expect } from 'vitest';
import { criarCidade, completarCidade, mesCidade, moradoresDe, calendario, ambiente, periodo, repsIniciais, mexerRep, opiniaoInicial, BM } from '../../src/game/bairros2';
import { enriquecer, mexer, mesMembro, promocao, temVaga, revelado, faseDoCargo, type Membro } from '../../src/game/integrantes';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const membro = (o: Partial<Membro> = {}): Membro => ({ id: 'fn1', n: 'Biu Pancada', age: 30, r: 2, rel: 50, pers: '😎 Tranquilo', ...o });

describe('Bairros 2.0', () => {
  it('os 20 bairros nascem com atributos, lojas e moradores', () => {
    const c = criarCidade(0, semente(1)); expect(c.bairros).toHaveLength(BM.bairros.length); expect(BM.bairros.length).toBe(26);
    for (const b of c.bairros) { expect(b.lojas.length).toBeGreaterThanOrEqual(2); expect(b.moradores.length).toBeGreaterThanOrEqual(BM.moradores_por_bairro); }
    expect(c.bairros[3].a.custo).toBeGreaterThan(c.bairros[12].a.custo);   // Boa Viagem mais cara que Nova Descoberta
  });
  it('violência derruba o comércio e a confiança e fica na memória do bairro', () => {
    const c = criarCidade(0, semente(2)); const b = c.bairros[7]; const com = b.a.comercio, conf = b.a.confianca;
    mesCidade(c, { mes: 1, violencia: { 7: 3 }, mudouDono: [] }, () => 0.99); expect(b.a.comercio).toBeLessThan(com); expect(b.a.confianca).toBeLessThan(conf); expect(b.mem[0].t).toMatch(/Tiroteio/);
  });
  it('save antigo de 20 bairros ganha os 6 novos sem repetir id', () => {
    const c = criarCidade(0, semente(11)); c.bairros.length = 20; const ids0 = new Set(Object.keys(c.moradores)); completarCidade(c, 50, semente(12));
    expect(c.bairros).toHaveLength(26); for (const b of c.bairros.slice(20)) { expect(moradoresDe(c, 20).length).toBeGreaterThanOrEqual(BM.moradores_por_bairro); for (const id of b.moradores) { expect(c.moradores[id]).toBeTruthy(); expect(ids0.has(id)).toBe(false); } for (const l of b.lojas) expect(c.moradores[l.dono]).toBeTruthy(); }
  });
  it('fevereiro é carnaval e junho é São João', () => { expect(calendario(1).festa).toMatch(/Carnaval/); expect(calendario(17).festa).toMatch(/São João/); });
  it('ambiente junta período, calendário e o clima do bairro', () => { const c = criarCidade(0, semente(3)); const a = ambiente(c, 0, 1, periodo(() => 0)); expect(a.join(' ')).toMatch(/Manhã/); expect(a.join(' ')).toMatch(/Fevereiro/); });
  it('reputações são separadas e presas entre 0 e 100', () => { const r = repsIniciais(); mexerRep(r, 'notoriedade', 200); mexerRep(r, 'comunidade', -200); expect(r.notoriedade).toBe(100); expect(r.comunidade).toBe(0); expect(r.confianca).toBe(50); });
  it('morador generoso gosta mais de ti que o rabugento', () => { const c = criarCidade(0, semente(4)); const m = Object.values(c.moradores)[0]; const r = repsIniciais(); expect(opiniaoInicial({ ...m, jeito: 'generoso' }, r)).toBeGreaterThan(opiniaoInicial({ ...m, jeito: 'rabugento' }, r)); });
  for (const anos of [10, 40]) it(`a cidade muda em ${anos} anos sem crescer sem fim`, () => {
    const rnd = semente(anos); const c = criarCidade(0, rnd); const lojas0 = c.bairros.flatMap(b => b.lojas.map(l => l.id)); const t0 = performance.now(); let noticias = 0;
    for (let mes = 1; mes <= anos * 12; mes++) noticias += mesCidade(c, { mes, violencia: rnd() < 0.3 ? { [Math.floor(rnd() * 20)]: 1 } : {}, mudouDono: [] }, rnd).length;
    expect(performance.now() - t0).toBeLessThan(anos * 80);
    expect(Object.keys(c.moradores).length).toBeLessThanOrEqual(320);
    for (const b of c.bairros) { expect(b.lojas.length).toBeLessThanOrEqual(12); expect(b.mem.length).toBeLessThanOrEqual(20); expect(moradoresDe(c, c.bairros.indexOf(b)).length).toBeGreaterThanOrEqual(BM.moradores_por_bairro); for (const v of Object.values(b.a)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); } }
    const fecharam = c.bairros.flatMap(b => b.lojas).filter(l => !l.aberta).length + lojas0.filter(id => !c.bairros.some(b => b.lojas.some(l => l.id === id))).length;
    expect(noticias).toBeGreaterThan(anos * 3); if (anos >= 40) expect(fecharam).toBeGreaterThan(3);
  });
});

describe('Integrantes', () => {
  it('ganha atributos separados, grupo e vida pessoal; traíra nasce com pouca lealdade', () => {
    const a = enriquecer(membro({ pers: '🤝 Leal' }), 0, semente(1)), b = enriquecer(membro({ pers: '🐍 Traíra' }), 0, semente(1));
    expect(a.leal!).toBeGreaterThan(b.leal!); expect(b.grupo).toBe('ambiciosos'); expect(a.vida!.sonho).toBeTruthy();
  });
  it('respeito alto não quer dizer lealdade: os atributos andam separados', () => {
    const n = enriquecer(membro(), 0, semente(2)); mexer(n, { resp: 60, leal: -60 }); expect(n.resp!).toBeGreaterThan(80); expect(n.leal!).toBeLessThan(30);
  });
  it('a lealdade só aparece depois de muita convivência, e nem assim direto', () => { const n = enriquecer(membro(), 0, semente(2)); expect(revelado(n).atributos).toBe(false); n.conhece = 4; expect(revelado(n).sonhos).toBe(true); });
  it('arrependido pode largar tudo; preso volta quando a pena acaba', () => {
    const n = enriquecer(membro(), 0, semente(3)); n.grupo = 'arrependidos'; const d = mesMembro(n, { mes: 5, vagaAcima: false, guerra: false, crise: false }, () => 0.001); expect(d!.tipo).toBe('sai');
    const p = enriquecer(membro({ id: 'fn2' }), 0, semente(3)); p.status = 'preso'; p.presoAte = 10; expect(mesMembro(p, { mes: 10, vagaAcima: false, guerra: false, crise: false }, () => 0.5)!.tipo).toBe('volta');
  });
  it('promoção precisa de tempo no cargo e de vaga; sem vaga, outro pode passar na frente', () => {
    const ms = [1, 2, 3, 4].map(k => enriquecer(membro({ id: 'f' + k, r: 4 }), 0, semente(k)));
    expect(promocao({ rank: 3, desdeCargo: 10, mes: 12 }, ms).motivo).toBe('pouco tempo no cargo');
    expect(promocao({ rank: 3, desdeCargo: 0, mes: 40 }, ms).motivo).toBe('não tem vaga');
    expect(temVaga(5, 1)).toBe(true); expect(faseDoCargo(7).fase).toBe('Patrão');
  });
});
