/**
 * Minha História (lote 05, parte 4): marcos descobertos comparando fotos do save, sem repetir e sem inventar marco
 * em save antigo; linha do tempo por geração e por ano.
 */
import { describe, it, expect } from 'vitest';
import { detectarMarcos, linhaDoTempo, type FotoVida } from '../../src/game/historia';

const foto = (o: Partial<FotoVida> = {}): FotoVida => ({ eu: 'p1', m: 10, trampo: '', nivel: 0, par: '', casado: false, exes: [], filhos: [], mortos: [], casaPropria: false, casa: 0, veiculos: 0, formacoes: [], preso: false, patrimonio: 0, faccao: '', bonde: false, ja: [], ...o });
const tipos = (a: FotoVida | null, b: FotoVida) => detectarMarcos(a, b).map(x => x.k);

describe('marcos da vida', () => {
  it('a primeira foto (save antigo) não gera marco nem repete depois o que já tinha', () => {
    const b = foto({ trampo: 'Garçom', par: 'Ana', casaPropria: true, veiculos: 1, patrimonio: 200000 });
    expect(tipos(null, b)).toEqual([]);
    const c = foto({ ...b, m: 11, ja: b.ja }); expect(tipos(b, c)).toEqual([]);
  });
  it('primeiro emprego, depois primeiro salário e promoção', () => {
    const a = foto(), b = foto({ trampo: 'Servente', m: 10 });
    expect(tipos(a, b)).toEqual(['primeiro_emprego']);
    const c = foto({ trampo: 'Servente', m: 11, nivel: 1, ja: b.ja });
    expect(tipos(b, c)).toEqual(['promocao', 'primeiro_salario']);
    const d = foto({ trampo: 'Servente', m: 12, nivel: 1, ja: c.ja }); expect(tipos(c, d)).toEqual([]);
  });
  it('namoro, casamento, separação e reconciliação com a mesma pessoa', () => {
    const a = foto(), b = foto({ par: 'Ana' }); expect(tipos(a, b)).toEqual(['primeiro_relacionamento']);
    const c = foto({ par: 'Ana', casado: true, ja: b.ja }); expect(tipos(b, c)).toEqual(['casamento']);
    const d = foto({ exes: ['Ana'], ja: c.ja }); expect(tipos(c, d)).toEqual(['separacao']);
    const e = foto({ par: 'Bia', exes: ['Ana'], ja: d.ja }); expect(tipos(d, e)).toEqual(['relacionamento']);
    const f = foto({ par: 'Ana', exes: ['Ana', 'Bia'], ja: e.ja }); expect(detectarMarcos(e, f).map(x => x.k)).toEqual(['reconciliacao', 'separacao']); // voltar com a Ana é terminar com a Bia
  });
  it('filho, morte, casa, carro, formatura, prisão e liberdade, com quem estava junto', () => {
    const a = foto({ filhos: ['Davi'] }), b = foto({ filhos: ['Davi', 'Lia'], mortos: ['Vó Lúcia'], casaPropria: true, casa: 3, veiculos: 1, formacoes: ['ensino médio'], preso: true });
    const L = detectarMarcos(a, b);
    expect(L.map(x => x.k)).toEqual(['filho', 'morte', 'casa_propria', 'primeiro_veiculo', 'formatura', 'prisao']);
    expect(L[0].com).toEqual(['Lia']); expect(L[0].emo).toBe(3);
    expect(tipos(b, foto({ ...b, preso: false, ja: b.ja }))).toEqual(['liberdade']);
  });
  it('degraus de patrimônio contam uma vez; falência só depois de ter juntado algo', () => {
    const a = foto({ patrimonio: 90000 }), b = foto({ patrimonio: 120000 });
    expect(tipos(a, b)).toEqual(['conquista']);
    const c = foto({ patrimonio: 130000, ja: b.ja }); expect(tipos(b, c)).toEqual([]);
    const d = foto({ patrimonio: -500, ja: c.ja }); expect(tipos(c, d)).toEqual(['falencia']);
    expect(tipos(foto({ patrimonio: 100 }), foto({ patrimonio: -100 }))).toEqual([]);
  });
  it('protagonista novo começa do zero sem herdar marcos', () => {
    const a = foto({ trampo: 'Garçom' }), b = foto({ eu: 'p2', trampo: 'Professor', par: 'Rui' });
    expect(tipos(a, b)).toEqual([]); expect(b.ja).toContain('primeiro_emprego');
  });
});

describe('linha do tempo', () => {
  it('geração atual primeiro, anos do mais novo pro mais velho, com a idade do protagonista', () => {
    const cr = [{ m: 0, t: 'a', tipo: 'marco', ger: 1 }, { m: 30, t: 'b', tipo: 'marco', ger: 1 }, { m: 300, t: 'c', tipo: 'marco', ger: 2 }, { m: 5, t: 'd', tipo: 'evento', ger: 1 }];
    const L = linhaDoTempo(cr, m => 2026 + Math.floor(m / 12), g => (g === 1 ? -216 : 60), c => c.tipo === 'marco');
    expect(L.map(g => g.ger)).toEqual([2, 1]); expect(L[1].anos.map(a => a.ano)).toEqual([2028, 2026]); expect(L[1].anos[1].idade).toBe(18); expect(L[0].anos[0].idade).toBe(20);
  });
});
