/**
 * Visual 2.0 — ícones da interface e regras de cenário (design/gdd/visual-2.md).
 */
import { describe, it, expect } from 'vitest';
import { iconesUI, EMOJI_ICONE } from '../../src/arte/icones2';
import { periodoDoMes, climaDe, festaDoMes, cenaDaCasa, cenaDoProtagonista, cenaDoEvento, marcoDe, cenaDaConversa, existe, CENAS } from '../../src/ui/cenas-regras';
import { mistura } from '../../src/ui/cenas';
import ARTE from '../../data/arte_pixel.json';

const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
const PALETA = new Set('.kwrRyYgGbBpPoNnsSle'.split(''));

describe('ícones da interface (12×12, paleta do jogo, contorno)', () => {
  const I = iconesUI();
  it('cada ícone tem 12 linhas de 12 caracteres e só usa a paleta', () => {
    expect(Object.keys(I).length).toBeGreaterThanOrEqual(30);
    for (const [n, g] of Object.entries(I)) {
      expect(g.length, n).toBe(12);
      for (const l of g) { expect(l.length, n).toBe(12); for (const c of l) expect(PALETA.has(c), `${n}:${c}`).toBe(true); }
    }
  });
  it('todo pixel pintado na borda do desenho encosta em contorno ou na borda da grade', () => {
    for (const [n, g] of Object.entries(I)) for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      const c = g[y][x]; if (c === '.' || c === 'k') continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy]?.[x + dx]; expect(v === undefined || v !== '.', `${n} (${x},${y}) sem contorno`).toBe(true); }
    }
  });
  it('todo emoji mapeado aponta pra um ícone que existe (novo ou do jogo)', () => {
    const tem = new Set([...Object.keys(I), ...Object.keys(ARTE.PXI), 'tv', 'house', 'shop', 'target', 'box', 'warn', 'swords', 'crown']);
    for (const [e, n] of Object.entries(EMOJI_ICONE)) expect(tem.has(n), `${e} → ${n}`).toBe(true);
  });
  it('não sobrescreve ícones que já existiam', () => {
    for (const n of Object.keys(I)) expect(n in ARTE.PXI, n).toBe(false);
  });
});

describe('regras de cenário', () => {
  it('período do mês segue os pesos', () => {
    expect(periodoDoMes(() => 0)).toBe('amanhecer');
    expect(periodoDoMes(() => 0.999)).toBe('madrugada');
  });
  it('clima pelo calendário e enchente', () => {
    expect(climaDe('Sol e calor', false, () => 0.1)).toBe('limpo');
    expect(climaDe('Chuva forte, alagamento', false, () => 0.1)).toBe('temporal');
    expect(climaDe('Chuva fina', false, () => 0.1)).toBe('chuva');
    expect(climaDe('qualquer', true)).toBe('temporal');
  });
  it('festas do calendário pernambucano', () => {
    expect(festaDoMes(1)).toBe('carnaval'); expect(festaDoMes(5)).toBe('sao_joao'); expect(festaDoMes(11)).toBe('natal'); expect(festaDoMes(3)).toBeNull();
  });
  it('casa por nível, com limite', () => {
    expect(cenaDaCasa(0)).toBe('casa_popular'); expect(cenaDaCasa(1)).toBe('quarto'); expect(cenaDaCasa(99)).toBe('mansao'); expect(cenaDaCasa(-3)).toBe('casa_popular');
  });
  it('protagonista: cadeia vence tudo; trabalho de dia; casa; rua do bairro', () => {
    const b = { preso: false, trampo: null, emCasa: false, nivelCasa: 1, bairro: 3, noite: false };
    expect(cenaDoProtagonista({ ...b, preso: true, trampo: 'medico' })).toBe('cela');
    expect(cenaDoProtagonista({ ...b, trampo: 'medico' })).toBe('consultorio');
    expect(cenaDoProtagonista({ ...b, trampo: 'medico', noite: true, emCasa: true })).toBe('quarto');
    expect(cenaDoProtagonista(b)).toBe('orla');
    expect(cenaDoProtagonista({ ...b, bairro: 999 })).toBe('rua');
  });
  it('evento e marco pelo texto', () => {
    expect(cenaDoEvento('⛓️ Foi pro pavilhão')).toBe('cela');
    expect(cenaDoEvento('Um dia comum')).toBeNull();
    expect(marcoDe('Casamento no sábado')).toBe('casamento');
    expect(marcoDe('Vó faleceu')).toBe('falecimento');
    expect(marcoDe('Comeu feijão')).toBeNull();
  });
  it('conversa por parentesco', () => {
    expect(cenaDaConversa('mãe')).toBe('cozinha'); expect(cenaDaConversa('prima')).toBe('sala'); expect(cenaDaConversa('vizinho')).toBe('rua');
  });
  it('todo cenário referenciado nos mapeamentos existe no catálogo', () => {
    const refs = [...CENAS.casa_por_moradia, ...Object.values(CENAS.trabalho), ...Object.values(CENAS.bairro_ext), ...CENAS.evento.map(e => e[1]), ...Object.values(CENAS.conversa)];
    for (const r of refs) expect(existe(r as string), r as string).toBe(true);
  });
  it('mistura de cores', () => {
    expect(mistura('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mistura('#ff0000', '#0000ff', 0)).toBe('#ff0000');
  });
  void seq;
});

import { aparenciaDe } from '../../src/arte/desenho/aparencia';
import { EXPRESSOES } from '../../src/arte/desenho/pessoa';
describe('rosto: expressões e envelhecimento sem perder a identidade', () => {
  const base = { g: 'm', sk: 3, hc: 1, hs: 2, ey: 1, mo: 0, bd: 1, sh: 4 };
  it('a expressão não muda a semente nem a roupa', () => {
    const a = aparenciaDe(base), b = aparenciaDe({ ...base, expr: 'triste' });
    expect(b.semente).toBe(a.semente); expect(b.topo).toEqual(a.topo); expect(b.expr).toBe('triste'); expect(a.expr).toBeUndefined();
  });
  it('expressão desconhecida é ignorada', () => { expect(aparenciaDe({ ...base, expr: 'raiva-secreta' }).expr).toBeUndefined(); });
  it('são 11 expressões', () => { expect(EXPRESSOES.length).toBe(11); });
  it('30 anos depois: mesmo corte, mesma cor de olho, mesma semente; cabelo grisalho e rugas aparecem', () => {
    const jovem = aparenciaDe(base);
    for (const ageV of [40, 48, 56, 64, 72]) {
      const v = aparenciaDe({ ...base, ageV });
      expect(v.cabelo.estilo, `corte aos ${ageV}`).toBe(jovem.cabelo.estilo);
      expect(v.olhos).toBe(jovem.olhos); expect(v.semente).toBe(jovem.semente); expect(v.pele).toBe(jovem.pele);
    }
    expect(aparenciaDe({ ...base, ageV: 30 }).rugas).toBe(0);
    expect(aparenciaDe({ ...base, ageV: 48 }).rugas).toBe(1);
    expect(aparenciaDe({ ...base, ageV: 56 }).rugas).toBe(2);
    expect(aparenciaDe({ ...base, ageV: 64 }).rugas).toBe(3);
    expect(aparenciaDe({ ...base, ageV: 52 }).cabelo.cor).not.toBe(jovem.cabelo.cor);
  });
});

import { gradeEmblema, escolhaEmblema } from '../../src/ui/emblema';
describe('emblemas fictícios das organizações', () => {
  it('a mesma organização tem sempre o mesmo emblema 16×16 com contorno', () => {
    const a = gradeEmblema('CM'), b = gradeEmblema('CM');
    expect(a).toEqual(b); expect(a.length).toBe(16); for (const l of a) expect(l.length).toBe(16);
    expect(a.join('')).toMatch(/k/); expect(a.join('')).toMatch(/w/);
  });
  it('organizações diferentes variam forma ou símbolo', () => {
    const ids = ['CM', 'BDM', 'TDR', 'OA', 'X1', 'X2', 'X3', 'X4'];
    const v = new Set(ids.map(i => JSON.stringify(escolhaEmblema(i))));
    expect(v.size).toBeGreaterThan(3);
  });
});

import MANIFESTO from '../../data/arte_manifesto.json';
describe('manifesto de arte', () => {
  it('lista todos os cenários do catálogo, cada um com o id da arte pendente', () => {
    const ids = (MANIFESTO.cenarios as { id: string; pendente: string }[]).map(c => c.id);
    expect(new Set(ids)).toEqual(new Set(Object.keys(CENAS.cenas)));
    for (const c of MANIFESTO.cenarios as { id: string; pendente: string }[]) expect(c.pendente).toBe('arte_cenario_' + c.id);
  });
  it('as 11 expressões do manifesto são as do desenhista', () => { expect(MANIFESTO.expressoes.ids).toEqual([...EXPRESSOES]); });
});
