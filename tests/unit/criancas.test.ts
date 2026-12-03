/**
 * Lote 04B — corpos de criança e adolescente: corpo pela idade (3–6, 7–11, 12–17), mesmo contorno
 * entre menino e menina nas faixas infantis, rosto e cabelo por âncora, e nada de adulto em menor:
 * sem barba, rugas, joias, gravata, roupa de adulto (só a infantil do lote 04C), tinta de cabelo ou corte de adulto antes da idade.
 */
import { describe, it, expect } from 'vitest';
import { visualDe, idadeDe } from '../../src/arte/v2/traduzir';
import { corpoPara, compativel, type Manifesto } from '../../src/arte/v2/regras';
import { aparenciaDe } from '../../src/arte/desenho/aparencia';
import { cabeloDe, cabeloVisivel, estiloInicial, genesDe, CORTES } from '../../src/game/cabelo';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const M = MANIFESTO as unknown as Manifesto;
const opc = { cabelo: (f: Record<string, unknown>, q: Parameters<NonNullable<NonNullable<Parameters<typeof visualDe>[2]>['cabelo']>>[1]) => cabeloDe({ ...q, sk: (f.sk as number) ?? 2, hc: f.hc as number }) };
const PROIBIDO = ['barba', 'idade_rosto', 'brinco', 'corrente', 'relogio', 'gravata', 'jaqueta', 'uniforme'];
const infantil = (id: string) => (M.itens[id].idade?.[1] ?? 99) <= 17;

describe('corpo pela idade', () => {
  it('3–6 criança pequena, 7–11 criança, 12–17 adolescente, 18 adulto', () => {
    for (const [sx, s] of [['m', 'm'], ['f', 'f']] as const) {
      expect(corpoPara(M, sx, 2, 'x')).toBeNull();
      for (const a of [3, 6]) expect(corpoPara(M, sx, a, 'x')).toBe('crianca_pequena_' + s);
      for (const a of [7, 11]) expect(corpoPara(M, sx, a, 'x')).toBe('crianca_' + s);
      for (const a of [12, 17]) expect(corpoPara(M, sx, a, 'x')).toBe('adolescente_' + s);
      expect(corpoPara(M, sx, 18, 'x')).toBe((sx === 'm' ? 'masc' : 'fem') + '_padrao_adulto');
    }
  });
  it('adolescente de 15 a 17 (marcado com kidA) usa o corpo adolescente, sem mudar o desenho antigo', () => {
    const f = { g: 'f', sk: 2, kidA: 16, n: 'teen' }; expect(idadeDe(f, aparenciaDe(f))).toBe(16); expect(visualDe(M, f)!.corpo).toBe('adolescente_f');
    expect(aparenciaDe(f).idade).not.toBe('crianca');
  });
  it('menino e menina da mesma faixa infantil têm o mesmo molde e as mesmas âncoras', () => {
    for (const fx of ['crianca_pequena', 'crianca']) { const m = M.corpos[fx + '_m'], f = M.corpos[fx + '_f']; expect(m.molde).toBe(f.molde); expect(m.ancoras).toEqual(f.ancoras); expect(m.retrato).toEqual(f.retrato); }
  });
});

describe('nada de adulto em menor de idade', () => {
  it('roupa, calçado e joia de adulto não servem nos moldes infantis', () => {
    const adulto = Object.keys(M.itens).filter(id => M.itens[id].ajuste === 'tela' && !infantil(id));
    for (const c of ['crianca_pequena_m', 'crianca_f', 'adolescente_m', 'adolescente_f']) for (const id of adulto) expect(compativel(M, id, c, 10), id + '@' + c).toBe(false);
  });
  it('sem barba, rugas, joias, gravata ou roupa de adulto, mesmo quando o visual antigo pedia', () => {
    for (let k = 0; k < 300; k++) {
      const v = visualDe(M, { g: k % 2 ? 'f' : 'm', sk: k % 6, kidA: 3 + (k % 15), n: 'z' + k, acc: ['chain', 'watch', 'tie', 'earring', 'beard'] }, opc)!;
      for (const [sl, id] of Object.entries(v.itens)) { expect(PROIBIDO, sl).not.toContain(sl); if (['roupa_cima', 'roupa_baixo', 'calcado'].includes(sl)) expect(infantil(id), id).toBe(true); }
    }
  });
  it('criança não chega com tinta nem descoloração no cabelo', () => {
    for (let k = 0; k < 400; k++) { const e = estiloInicial(genesDe('c' + k, k % 6), k % 2 ? 'f' : 'm', 3 + (k % 15), 'c' + k); expect(e.tinta).toBeUndefined(); expect(e.desc).toBeFalsy(); }
  });
  it('corte de adulto (penteado pra trás) só a partir da idade mínima; antes, o mais parecido', () => {
    const g = genesDe('x', 2); g.tex = 'liso';
    expect(cabeloVisivel(g, { corte: 'cabelo_slick_back', meses: 0 }, 'm', 9, 's').corte).not.toBe('cabelo_slick_back');
    expect(cabeloVisivel(g, { corte: 'cabelo_slick_back', meses: 0 }, 'm', 15, 's').corte).toBe('cabelo_slick_back');
    expect(CORTES.cabelo_slick_back.idade_min).toBeGreaterThan(11);
  });
  it('rosto e cabelo encaixam por âncora nas crianças (escala dentro do limite)', () => {
    const v = visualDe(M, { g: 'f', sk: 1, kidA: 5, n: 'a' }, opc)!; expect(v.itens.olhos).toBeTruthy(); expect(v.itens.boca).toBeTruthy(); expect(v.itens.cabelo).toBeTruthy();
  });
});
