// Vitest: do rosto que o jogo sorteia para a aparência do desenhista novo (src/arte/desenho/aparencia.ts).
import { describe, expect, it } from 'vitest';
import V from '../../data/arte_visual.json';
import PX from '../../data/arte_pixel.json';
import { aparenciaDe, idadeVisual } from '../../src/arte/desenho/aparencia';

const rapaz = { g: 'm', sk: 3, hc: 0, mo: 1, bd: 0, acc: [], sh: 2, bg: 1 };

describe('aparenciaDe', () => {
  it('a mesma pessoa sai sempre igual', () => {
    expect(aparenciaDe({ ...rapaz })).toEqual(aparenciaDe({ ...rapaz }));
  });

  it('envelhecer e crescer não troca a roupa nem o cabelo', () => {
    const a = aparenciaDe(rapaz), b = aparenciaDe({ ...rapaz, ageV: 44 }), k = aparenciaDe({ ...rapaz, kidA: 8 });
    expect(b.topo).toEqual(a.topo);
    expect(b.cabelo.estilo).toBe(a.cabelo.estilo);
    expect(k.topo).toEqual(a.topo);
  });

  it('pele, cor do cabelo e boca vêm do rosto do jogo', () => {
    const a = aparenciaDe(rapaz);
    expect(a.pele).toBe(PX.SKIN[3]);
    expect(a.cabelo.cor).toBe(PX.HAIRC[0]);
    expect(a.boca).toBe(1);
  });

  it('criança: corpo menor e cabeça proporcionalmente maior, sem barba', () => {
    const k = aparenciaDe({ ...rapaz, bd: 3, kidA: 6 });
    expect(k.idade).toBe('crianca');
    expect(k.escalaCorpo).toBeLessThan(1);
    expect(k.escalaCabeca).toBeGreaterThan(k.escalaCorpo);
    expect(k.barba).toBe(0);
  });

  it('velho tem cabelo grisalho ou branco', () => {
    const v = aparenciaDe({ ...rapaz, old: true });
    expect(v.idade).toBe('velho');
    expect([V.cabelo_grisalho, V.cabelo_branco]).toContain(v.cabelo.cor);
  });

  it('acessórios de profissão mandam na roupa', () => {
    expect(aparenciaDe({ ...rapaz, acc: ['cop', 'copcap'] })).toMatchObject({ topo: { tipo: 'farda' }, chapeu: { tipo: 'quepe' }, calcado: { tipo: 'coturno' } });
    expect(aparenciaDe({ ...rapaz, acc: ['doc'] }).topo.tipo).toBe('jaleco');
    expect(aparenciaDe({ ...rapaz, acc: ['tie'] })).toMatchObject({ topo: { tipo: 'camisa' }, gravata: PX.SHIRT[2] });
    expect(aparenciaDe({ ...rapaz, acc: ['stripes'] }).topo.tipo).toBe('listrado');
    expect(aparenciaDe({ ...rapaz, acc: ['shades', 'earring', 'scar'] })).toMatchObject({ oculos: 'escuro', brinco: true, cicatriz: true });
  });

  it('pele clara quase nunca recebe os penteados de pele escura', () => {
    let escuros = 0;
    for (let i = 0; i < 200; i++) {
      const e = aparenciaDe({ g: 'm', sk: 0, hc: 0, sh: i % 10, bg: i % 10, mo: i % 4 }).cabelo.estilo;
      if (V.estilos_de_pele_escura.includes(e)) escuros++;
    }
    expect(escuros).toBeLessThan(40);
  });
});

describe('roupa do jogador', () => {
  const roupa = { topo: { tipo: 'camiseta', cor: '#b6e23a' }, calcado: { tipo: 'molinha', cor: '#1d1d22', sola: '#1d1d22' }, relogio: '#2f8a4f' };
  it('o que está vestido manda na aparência, e o que não está fica de fora', () => {
    const a = aparenciaDe({ ...rapaz, acc: ['cap'], roupa });
    expect(a.topo).toEqual(roupa.topo);
    expect(a.calcado.tipo).toBe('molinha');
    expect(a.relogio).toBe('#2f8a4f');
    expect(a.chapeu).toBeNull();
    expect(a.baixo.tipo).toBe('bermuda');
  });

  it('a roupa não muda o rosto', () => {
    const a = aparenciaDe(rapaz), b = aparenciaDe({ ...rapaz, roupa });
    expect([b.pele, b.cabelo, b.olhos, b.boca]).toEqual([a.pele, a.cabelo, a.olhos, a.boca]);
  });

  it('na cadeia vale o uniforme listrado, não a roupa', () => {
    expect(aparenciaDe({ ...rapaz, acc: ['stripes'], roupa }).topo.tipo).toBe('listrado');
  });
});

describe('idadeVisual', () => {
  it('criança abaixo de 15, velho pelo rosto ou depois dos 60, adulto depois dos 35', () => {
    expect(idadeVisual({ kidA: 14 })).toBe('crianca');
    expect(idadeVisual({ kidA: 15 })).toBe('jovem');
    expect(idadeVisual({ old: true })).toBe('velho');
    expect(idadeVisual({ ageV: 60 })).toBe('velho');
    expect(idadeVisual({ ageV: 36 })).toBe('adulto');
    expect(idadeVisual({ ageV: 36, young: true })).toBe('jovem');
  });
});
