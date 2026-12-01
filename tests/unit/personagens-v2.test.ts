/**
 * Motor de personagens v2 (docs/arte/motor-personagens-v2.md): regras puras, operações de imagem e a
 * tradução do rosto antigo pro visual novo.
 */
import { describe, it, expect } from 'vitest';
import { rampaDeCor, corNaRampa, tingir, tirarVerde, reduzirPorBloco, analisar, luminancia, binarizarAlfa, type Raw } from '../../src/arte/v2/imagem';
import { compativel, posicionar, corpoPara, planejar, escolherEstavel, conferirManifesto, type Manifesto } from '../../src/arte/v2/regras';
import { visualDe } from '../../src/arte/v2/traduzir';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const raw = (w: number, h: number, f: (x: number, y: number) => [number, number, number, number]): Raw => {
  const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set(f(x, y), (y * w + x) * 4); return { w, h, d };
};
const px = (r: Raw, x: number, y: number) => [...r.d.slice((y * r.w + x) * 4, (y * r.w + x) * 4 + 4)];

/** Manifesto de teste: dois corpos adultos do mesmo molde, uma criança, e peças de cada tipo. */
function manifestoTeste(): Manifesto {
  const base = structuredClone(MANIFESTO) as unknown as Manifesto;
  const anc = (k: number) => ({ topo_cabeca: { x: 512, y: 160 * k }, olhos: { x: 512, y: 260 * k }, queixo: { x: 512, y: 330 * k }, ombros: { x: 512, y: 380 * k }, cintura: { x: 512, y: 650 * k }, pes: { x: 512, y: 1472 } });
  base.corpos = {
    masc_padrao_adulto: { sexo: 'm', idade: [18, 59], estrutura: 'padrao', molde: 'masc_padrao', arquivo: 'corpos/masc_padrao_adulto.png', tinta: [{ canal: 'pele', mascara: 'corpos/masc_padrao_adulto_pele.png' }], ancoras: anc(1), medidas: { largura_cabeca: 150 }, retrato: { x: 384, y: 120, lado: 256 }, mascaras: { bracos: 'corpos/masc_padrao_adulto_m_bracos.png' } },
    masc_forte_adulto: { sexo: 'm', idade: [18, 59], estrutura: 'forte', molde: 'masc_forte', arquivo: 'corpos/masc_forte_adulto.png', ancoras: anc(1), medidas: { largura_cabeca: 156 }, retrato: { x: 384, y: 120, lado: 256 } },
    masc_crianca: { sexo: 'm', idade: [5, 11], estrutura: 'padrao', molde: 'masc_crianca', arquivo: 'corpos/masc_crianca.png', ancoras: { ...anc(1), topo_cabeca: { x: 512, y: 600 }, olhos: { x: 512, y: 690 } }, medidas: { largura_cabeca: 120 }, retrato: { x: 400, y: 560, lado: 224 } },
  };
  base.itens = {
    camiseta_basica: { slot: 'roupa_cima', categoria: 'camiseta', ajuste: 'tela', moldes: ['masc_padrao'], partes: [{ camada: 'roupa_cima', arquivos: { '*': 'roupas/camiseta.png', masc_forte: 'roupas/camiseta_forte.png' }, tinta: [{ canal: 'roupa' }] }], equivale: ['topo:camiseta', 'topo:regata'], esconde_corpo: ['bracos'] },
    calca_jeans: { slot: 'roupa_baixo', categoria: 'calca', ajuste: 'tela', moldes: ['masc_padrao'], partes: [{ camada: 'roupa_baixo', arquivos: { '*': 'roupas/calca.png' }, tinta: [{ canal: 'roupa' }] }], equivale: ['baixo:calca'] },
    cabelo_black: { slot: 'cabelo', categoria: 'cabelo', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'topo_cabeca', medida: 'largura_cabeca', partes: [{ camada: 'cabelo_tras', arquivos: { '*': 'cabelos/black_tras.png' }, tinta: [{ canal: 'cabelo' }] }, { camada: 'cabelo_frente', arquivos: { '*': 'cabelos/black_frente.png' }, tinta: [{ canal: 'cabelo' }] }], equivale: ['cabelo:black'] },
    cabelo_raspado: { slot: 'cabelo', categoria: 'cabelo', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'topo_cabeca', medida: 'largura_cabeca', partes: [{ camada: 'cabelo_frente', arquivos: { '*': 'cabelos/raspado.png' }, tinta: [{ canal: 'cabelo' }] }], equivale: ['cabelo:raspado'] },
    bone_aba_reta: { slot: 'chapeu', categoria: 'bone', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'topo_cabeca', medida: 'largura_cabeca', partes: [{ camada: 'chapeu', arquivos: { '*': 'chapeus/bone.png' }, tinta: [{ canal: 'roupa' }] }], recorta: [{ camada: 'cabelo_frente', mascara: 'chapeus/bone_recorte.png' }], equivale: ['chapeu:bone'] },
    olhos_1: { slot: 'olhos', categoria: 'olhos', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'olhos', medida: 'largura_cabeca', partes: [{ camada: 'olhos', arquivos: { '*': 'rosto/olhos_1.png' }, tinta: [{ canal: 'olhos', mascara: 'rosto/olhos_1_iris.png' }], expr: { feliz: { '*': 'rosto/olhos_1_feliz.png' } } }] },
    olhos_2: { slot: 'olhos', categoria: 'olhos', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'olhos', partes: [{ camada: 'olhos', arquivos: { '*': 'rosto/olhos_2.png' } }] },
    jaleco: { slot: 'uniforme', categoria: 'jaleco', ajuste: 'tela', moldes: ['masc_padrao'], partes: [{ camada: 'uniforme', arquivos: { '*': 'uniformes/jaleco.png', masc_forte: 'uniformes/jaleco_forte.png' } }], substitui: ['roupa_cima'], equivale: ['uniforme:medico', 'topo:jaleco'] },
    so_fem: { slot: 'roupa_cima', categoria: 'cropped', ajuste: 'tela', sexo: 'f', moldes: ['fem_padrao'], partes: [{ camada: 'roupa_cima', arquivos: { '*': 'roupas/cropped.png' } }] },
    rugas_2: { slot: 'idade_rosto', categoria: 'rugas', ajuste: 'ancora', feito_para: 'masc_padrao_adulto', ancora: 'olhos', idade: [50, 120], partes: [{ camada: 'idade_rosto', arquivos: { '*': 'idade/rugas_2.png' } }], equivale: ['rugas:2'] },
  };
  return base;
}

describe('imagem: rampas e tinta', () => {
  it('a rampa vai do escuro ao claro, com a cor base no meio', () => {
    const r = rampaDeCor('#c0392b', 7); expect(r).toHaveLength(7); expect(r[3]).toBe('#c0392b');
    const L = r.map(h => luminancia(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)));
    for (let i = 1; i < L.length; i++) expect(L[i]).toBeGreaterThan(L[i - 1]);
  });
  it('preto vira o começo da rampa e branco o fim', () => {
    const r = ['#000010', '#808080', '#ffffef'];
    expect(corNaRampa(r, 0).map(Math.round)).toEqual([0, 0, 16]); expect(corNaRampa(r, 255).map(Math.round)).toEqual([255, 255, 239]);
  });
  it('tingir respeita a máscara e nunca mexe no alfa', () => {
    const img = raw(2, 1, () => [128, 128, 128, 200]), m = raw(2, 1, x => [0, 0, 0, x === 0 ? 255 : 0]);
    const t = tingir(img, ['#000000', '#ff0000', '#ffffff'], m);
    expect(px(t, 0, 0)[0]).toBeGreaterThan(200); expect(px(t, 0, 0)[1]).toBeLessThan(20); expect(px(t, 1, 0)).toEqual([128, 128, 128, 200]); expect(px(t, 0, 0)[3]).toBe(200);
  });
});
describe('imagem: teto da tinta', () => {
  it('pinta a boca com a pele mas deixa o dente branco como veio', () => {
    const img = raw(2, 1, x => (x ? [230, 230, 230, 255] : [90, 90, 90, 255])), t = tingir(img, ['#000000', '#8a4a2a', '#ffffff'], null, 200);
    expect(px(t, 1, 0)).toEqual([230, 230, 230, 255]); expect(px(t, 0, 0)[0]).toBeGreaterThan(px(t, 0, 0)[2]);
  });
});
describe('imagem: importação', () => {
  it('tira o fundo verde e mantém a peça', () => {
    const t = tirarVerde(raw(2, 1, x => (x ? [0, 255, 0, 255] : [200, 50, 50, 255])));
    expect(px(t, 1, 0)[3]).toBe(0); expect(px(t, 0, 0)).toEqual([200, 50, 50, 255]);
  });
  it('reduz por bloco sem borrar: a cor da maioria ganha; bloco quase vazio fica transparente', () => {
    const img = raw(8, 4, (x, y) => (x < 4 ? (x === 0 && y === 0 ? [0, 0, 255, 255] : [255, 0, 0, 255]) : (x === 4 && y === 0 ? [0, 255, 0, 255] : [0, 0, 0, 0])));
    const r = reduzirPorBloco(img, 4); expect(r.w).toBe(2); expect(r.h).toBe(1);
    expect(px(r, 0, 0)).toEqual([255, 0, 0, 255]); expect(px(r, 1, 0)[3]).toBe(0);
  });
  it('binariza o alfa (pixel art não tem meio-transparente)', () => {
    const b = binarizarAlfa(raw(3, 1, x => [9, 9, 9, [10, 130, 250][x]])); expect([px(b, 0, 0)[3], px(b, 1, 0)[3], px(b, 2, 0)[3]]).toEqual([0, 255, 255]);
  });
  it('a análise mede caixa, borda, cinza e fidelidade à grade', () => {
    const a = analisar(raw(8, 8, (x, y) => (x >= 4 && y >= 4 ? [120, 120, 120, 255] : [0, 0, 0, 0])), 4);
    expect(a.caixa).toEqual({ x: 4, y: 4, w: 4, h: 4 }); expect(a.encostaBorda).toBe(true); expect(a.fracCinza).toBe(1); expect(a.fracBlocosLisos).toBe(1); expect(a.fracSemi).toBe(0);
  });
});

describe('regras: compatibilidade, âncoras e corpo', () => {
  const M = manifestoTeste();
  it('peça de tela serve no molde dela e no corpo que tem arquivo próprio', () => {
    expect(compativel(M, 'camiseta_basica', 'masc_padrao_adulto')).toBe(true);
    expect(compativel(M, 'camiseta_basica', 'masc_forte_adulto')).toBe(true);
    expect(compativel(M, 'calca_jeans', 'masc_forte_adulto')).toBe(false);
    expect(compativel(M, 'so_fem', 'masc_padrao_adulto')).toBe(false);
  });
  it('peça por âncora serve em todo corpo que tem a âncora, respeitando a idade', () => {
    expect(compativel(M, 'cabelo_black', 'masc_crianca', 8)).toBe(true);
    expect(compativel(M, 'rugas_2', 'masc_padrao_adulto', 30)).toBe(false); expect(compativel(M, 'rugas_2', 'masc_padrao_adulto', 55)).toBe(true);
  });
  it('posiciona pela âncora com escala uniforme (nunca estica um eixo só)', () => {
    const p = posicionar(M, 'cabelo_black', 'masc_crianca'); expect(p.escala).toBeCloseTo(0.8); expect(p.y).toBeCloseTo(600 - 160 * 0.8); expect(p.x).toBeCloseTo(512 - 512 * 0.8);
    expect(posicionar(M, 'camiseta_basica', 'masc_forte_adulto')).toEqual({ x: 0, y: 0, escala: 1 });
  });
  it('escolhe o corpo por sexo e idade, preferindo a estrutura pedida; sem corpo devolve null', () => {
    expect(corpoPara(M, 'm', 30, 'x', 'forte')).toBe('masc_forte_adulto'); expect(corpoPara(M, 'm', 8, 'x')).toBe('masc_crianca');
    expect(corpoPara(M, 'f', 30, 'x')).toBeNull(); expect(corpoPara(M, 'm', 70, 'x')).toBeNull();
  });
  it('a escolha estável só muda pra quem a peça nova ganha', () => {
    const ids = ['a', 'b', 'c', 'd'], antes = Array.from({ length: 200 }, (_, i) => escolherEstavel('p' + i, ids)), depois = Array.from({ length: 200 }, (_, i) => escolherEstavel('p' + i, [...ids, 'e']));
    const mudou = antes.filter((x, i) => x !== depois[i]); expect(mudou.length).toBeGreaterThan(0); expect(depois.filter((x, i) => x !== antes[i]).every(x => x === 'e')).toBe(true);
  });
});

describe('regras: plano de composição', () => {
  const M = manifestoTeste();
  it('camadas em ordem, tinta por canal, máscara do corpo, recorte e expressão', () => {
    const P = planejar(M, { corpo: 'masc_padrao_adulto', idade: 25, expr: 'feliz', itens: { roupa_cima: 'camiseta_basica', cabelo: 'cabelo_black', chapeu: 'bone_aba_reta', olhos: 'olhos_1' }, rampas: { pele: ['#000000', '#ffffff'], cabelo: ['#111111', '#222222'], olhos: ['#0000ff', '#00ffff'], 'camiseta_basica:roupa': ['#ff0000', '#ffaaaa'] } });
    const camadas = P.ops.map(o => o.camada);
    expect(camadas).toEqual(['cabelo_tras', 'corpo', 'roupa_cima', 'olhos', 'cabelo_frente', 'chapeu']);
    expect(P.ops.find(o => o.camada === 'corpo')!.tinta[0].mascara).toBe('corpos/masc_padrao_adulto_pele.png');
    expect(P.ops.find(o => o.camada === 'roupa_cima')!.tinta[0].rampa[0]).toBe('#ff0000');
    expect(P.ops.find(o => o.camada === 'olhos')!.arquivo).toBe('rosto/olhos_1_feliz.png');
    expect(P.esconde).toEqual(['bracos']); expect(P.recortes[0].camada).toBe('cabelo_frente'); expect(P.faltando).toEqual([]);
  });
  it('uniforme substitui a roupa de cima; peça incompatível vai pra lista de faltando', () => {
    const P = planejar(M, { corpo: 'masc_padrao_adulto', idade: 30, itens: { roupa_cima: 'camiseta_basica', uniforme: 'jaleco', extra: 'so_fem' }, rampas: {} });
    expect(P.ops.map(o => o.item)).not.toContain('camiseta_basica'); expect(P.ops.map(o => o.item)).toContain('jaleco'); expect(P.faltando).toContain('so_fem@masc_padrao_adulto');
  });
  it('o manifesto de teste passa na conferência e acha arquivo que falta', () => {
    expect(conferirManifesto(M)).toEqual([]);
    expect(conferirManifesto(M, a => a !== 'roupas/calca.png')).toEqual(['item calca_jeans: arquivo roupas/calca.png não existe']);
  });
});

describe('tradução do rosto antigo pro visual novo', () => {
  const M = manifestoTeste();
  const pessoa = { g: 'm', sk: 3, hc: 1, hs: 2, ey: 1, mo: 0, bd: 0, sh: 4, brow: 1 };
  it('é determinística e não precisa gravar nada no save', () => {
    const f = { ...pessoa }, a = visualDe(M, f), b = visualDe(M, { ...pessoa }); expect(a).toEqual(b); expect(f).toEqual(pessoa);
  });
  it('a pele vem dos 6 tons do manifesto; sem corpo pra pessoa, devolve null (o jogo usa o motor antigo)', () => {
    expect(visualDe(M, pessoa)!.rampas.pele).toEqual((MANIFESTO.rampas.pele as string[][])[3]);
    expect(visualDe(M, { g: 'f', sk: 2 })).toBeNull(); expect(visualDe(M, { g: 'm', sk: 2, old: true })).toBeNull();
  });
  it('a expressão não muda corpo, cabelo nem roupa', () => {
    const a = visualDe(M, pessoa)!, b = visualDe(M, { ...pessoa, expr: 'feliz' })!;
    expect(b.expr).toBe('feliz'); expect(b.corpo).toBe(a.corpo); expect(b.itens).toEqual(a.itens);
  });
  it('filho com o mesmo índice de olho dos pais pega a mesma peça de olho', () => {
    const pai = visualDe(M, { g: 'm', sk: 2, ey: 1 })!, filho = visualDe(M, { g: 'm', sk: 4, ey: 1, kidA: 8 })!;
    expect(filho.corpo).toBe('masc_crianca'); expect(filho.itens.olhos).toBe(pai.itens.olhos);
  });
  it('uniforme da profissão vira o uniforme novo quando existe', () => {
    const v = visualDe(M, { g: 'm', sk: 2, acc: ['doc'] })!; expect(v.itens.uniforme).toBe('jaleco');
  });
});

describe('estado arquivado', () => {
  it('corpo arquivado sai do sorteio do jogo mas continua no manifesto', () => {
    const M = structuredClone(manifestoTeste()); M.corpos.masc_forte_adulto.estado = 'arquivado';
    for (let i = 0; i < 30; i++) expect(corpoPara(M, 'm', 30, 'p' + i)).toBe('masc_padrao_adulto');
    expect(M.corpos.masc_forte_adulto).toBeDefined();
  });
  it('peça arquivada não é escolhida pra ninguém', () => {
    const M = structuredClone(manifestoTeste()); M.corpos.masc_forte_adulto.estado = 'arquivado'; M.itens.cabelo_black.estado = 'arquivado';
    expect(visualDe(M, { g: 'm', sk: 2, hs: 2 })!.itens.cabelo).not.toBe('cabelo_black');
  });
});
