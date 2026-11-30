import { describe, it, expect } from 'vitest';
import { perfilDaArma, planoDoTiro, planoDaRecarga, planoDoGolpe, PERFIS, impulsoDaRua } from '../../src/audio/tiros';
import armas from '../../data/armas_combate.json';

/** Sorteio fixo pra os testes darem sempre o mesmo resultado. */
const fixo = () => 0.5;
const NOMES_EXTRAS = ['Taco de beisebol', 'Pistola .380', 'Revólver .357 Magnum', 'Escopeta cano serrado', 'Glock com kit rajada', 'Uzi', 'AK-47', 'Fuzil .50', 'Pistola com silenciador', 'Escopeta semiautomática', 'Sniper .308'];

describe('som das armas', () => {
  it('toda arma do jogo tem um perfil de som que existe', () => {
    for (const n of [...armas.WEAP.map(w => w.n), ...NOMES_EXTRAS]) expect(PERFIS[perfilDaArma(n)], n).toBeTruthy();
  });

  it('cada arma de fogo tem o seu próprio som', () => {
    const fogo = [...armas.WEAP.map(w => w.n), ...NOMES_EXTRAS].filter(n => PERFIS[perfilDaArma(n)].tipo === 'fogo');
    const ids = new Set(fogo.map(perfilDaArma));
    expect(ids.size).toBe(fogo.length);
  });

  it('acha o perfil certo pelos nomes parecidos', () => {
    expect(perfilDaArma('Revólver .38')).toBe('revolver_38');
    expect(perfilDaArma('Revólver .357 Magnum')).toBe('revolver_357');
    expect(perfilDaArma('Pistola com silenciador')).toBe('pistola_silenciada');
    expect(perfilDaArma('Escopeta 12')).toBe('escopeta_12');
    expect(perfilDaArma('Mão limpa')).toBe('mao');
  });

  it('revólver não cospe cápsula; pistola cospe cápsula de metal', () => {
    const rev = planoDoTiro('revolver_38', 1, 0, 0, fixo).eventos;
    const pis = planoDoTiro('pistola_9', 1, 0, 0, fixo).eventos;
    expect(rev.some(e => e.k === 'ping')).toBe(false);
    expect(pis.some(e => e.k === 'ping')).toBe(true);
  });

  it('fuzil tem o estalo supersônico; pistola não', () => {
    expect(planoDoTiro('ak47', 1, 0, 0, fixo).eventos.some(e => e.k === 'supersonico')).toBe(true);
    expect(planoDoTiro('pistola_9', 1, 0, 0, fixo).eventos.some(e => e.k === 'supersonico')).toBe(false);
  });

  it('silenciador é muito mais baixo e quase sem eco', () => {
    const sil = planoDoTiro('pistola_silenciada', 1, 0, 0, fixo), nor = planoDoTiro('pistola_9', 1, 0, 0, fixo);
    const corpo = (p: typeof sil) => p.eventos.find(e => e.k === 'corpo')!.vol;
    expect(corpo(sil)).toBeLessThan(corpo(nor) / 2);
    expect(sil.cauda).toBeLessThan(nor.cauda / 4);
  });

  it('rajada respeita a cadência da arma', () => {
    const p = planoDoTiro('uzi', 5, 0, 0, fixo).eventos.filter(e => e.k === 'corpo');
    expect(p).toHaveLength(5);
    expect(p[4].t).toBeCloseTo(4 * PERFIS.uzi.cadencia!, 5);
  });

  it('tiro longe é mais baixo, mais abafado e com mais eco', () => {
    const perto = planoDoTiro('pistola_40', 1, 0, 0, fixo), longe = planoDoTiro('pistola_40', 1, 1, 0, fixo);
    expect(longe.vol).toBeLessThan(perto.vol);
    expect(longe.corte).toBeLessThan(perto.corte / 5);
    expect(longe.cauda).toBeGreaterThan(perto.cauda);
    expect(longe.eventos.some(e => e.k === 'ping')).toBe(false);   // de longe não se ouve a cápsula
  });

  it('escopeta de bomba engatilha depois do tiro', () => {
    const ev = planoDoTiro('escopeta_12', 1, 0, 0, fixo).eventos;
    expect(ev.filter(e => e.k === 'clique' && e.t > 0.3).length).toBeGreaterThanOrEqual(2);
  });

  it('recarga muda com o tipo de arma', () => {
    const dur = (id: string) => Math.max(...planoDaRecarga(id, fixo).eventos.map(e => e.t));
    expect(planoDaRecarga('revolver_38', fixo).eventos.some(e => e.k === 'ping')).toBe(true);   // cápsulas caindo do tambor
    expect(dur('escopeta_12')).toBeGreaterThan(dur('pistola_9'));
  });

  it('golpe tem vento e pancada, sem tiro', () => {
    const ev = planoDoGolpe('taco', 1, 0, 0, fixo).eventos;
    expect(ev.some(e => e.k === 'raspa')).toBe(true);
    expect(ev.some(e => e.k === 'corpo')).toBe(false);
  });

  it('o eco da rua decai e não estoura', () => {
    const [L] = impulsoDaRua(8000, fixo);
    const meio = L.slice(Math.floor(L.length * 0.6)).reduce((a, v) => Math.max(a, Math.abs(v)), 0);
    const comeco = L.slice(0, 800).reduce((a, v) => Math.max(a, Math.abs(v)), 0);
    expect(meio).toBeLessThan(comeco);
    expect(Number.isFinite(meio)).toBe(true);
  });
});
