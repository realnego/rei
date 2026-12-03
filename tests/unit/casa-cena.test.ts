// Casa montada (lotes 06 e 07): só aparece o que o jogador tem, nada duplica, a arrumação fica por moradia,
// o que não cabe vai pra guardados com motivo, e o conforto separa estrutura de móveis. Valida também os PNGs importados.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { novaCasa, comprar, vender, conforto, confortoPartes, CASA, type Casa } from '../../src/game/casa';
import { montarCasa, moverMovel, alternarGuardado, limparDisposicao, comodosDa, CENA_CASA } from '../../src/game/casa-cena';

const vazia = (h = 0): Casa => ({ v: 1, mv: [], ref: {}, h });
const naCena = (c: Casa, h: number) => montarCasa(c, h).comodos.flatMap(r => r.pecas.filter(p => p.camada !== 'cadeira').map(p => p.k));
const todos = (c: Casa, h: number) => { const M = montarCasa(c, h); return [...naCena(c, h), ...M.guardados.map(g => g.k)]; };

describe('casa montada', () => {
  it('casa vazia não mostra móvel nenhum', () => {
    for (let h = 0; h < 6; h++) { const M = montarCasa(vazia(h), h); expect(M.comodos.length).toBeGreaterThan(0); expect(M.comodos.every(r => r.pecas.length === 0)).toBe(true); expect(M.guardados).toEqual([]); }
  });
  it('só aparece o que está no save, cada item uma vez (na cena ou guardado)', () => {
    const c = novaCasa(0, 0); for (const k of Object.keys(CASA.itens)) comprar(c, k, 1, 1);
    for (let h = 0; h < 6; h++) {
      const ks = naCena(c, h); expect(new Set(ks).size).toBe(ks.length);
      for (const k of ks) expect(c.mv.some(m => m.k === k)).toBe(true);
      expect(todos(c, h).sort()).toEqual([...new Set(c.mv.map(m => m.k))].sort());
    }
  });
  it('comprar a cama de casal tira a de solteiro (mesmo grupo), sem duplicar', () => {
    const c = novaCasa(0, 0); const volta = comprar(c, 'cama_casal', 2, 3);
    expect(volta).toBeGreaterThan(0); expect(c.mv.some(m => m.k === 'cama')).toBe(false); expect(c.mv.filter(m => m.k === 'cama_casal')).toHaveLength(1);
    expect(naCena(c, 0)).toContain('cama_casal'); expect(naCena(c, 0)).not.toContain('cama');
    comprar(c, 'frigobar', 1, 4); expect(c.mv.some(m => m.k === 'geladeira')).toBe(false);
  });
  it('vender tira da cena e da arrumação salva', () => {
    const c = novaCasa(0, 0); alternarGuardado(c, 0, 'ventilador'); expect(c.lay?.['0']?.gd).toContain('ventilador');
    vender(c, 'ventilador'); limparDisposicao(c);
    expect(todos(c, 0)).not.toContain('ventilador'); expect(c.lay?.['0']?.gd).toEqual([]);
  });
  it('a prévia mostra o item marcado sem mexer no save', () => {
    const c = novaCasa(0, 0); const antes = JSON.stringify(c);
    const P = montarCasa(c, 2, 'tv').comodos.flatMap(r => r.pecas).filter(p => p.previa);
    expect(P.map(p => p.k)).toEqual(['tv']); expect(JSON.stringify(c)).toBe(antes);
  });
  it('o que não cabe fica guardado com motivo, e o essencial entra primeiro', () => {
    const c = novaCasa(0, 2); for (const k of ['sofa', 'comoda', 'estante', 'escrivaninha', 'planta', 'caixa_som', 'abajur', 'maquina']) comprar(c, k, 1, 1);
    const M = montarCasa(c, 2); const ks = naCena(c, 2);
    for (const k of ['cama', 'geladeira', 'fogao']) expect(ks).toContain(k);
    expect(M.guardados.some(g => g.motivo === 'sem_espaco')).toBe(true);
    const piso = M.comodos[0].pecas.filter(p => p.camada === 'chao');
    for (const p of piso) { expect(p.x - p.ax).toBeGreaterThanOrEqual(CENA_CASA.x_min); expect(p.x - p.ax + p.w).toBeLessThanOrEqual(CENA_CASA.x_max); }
    // nada de chão se sobrepõe
    const faixas = piso.map(p => [p.x - p.ax, p.x - p.ax + p.w]).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < faixas.length; i++) expect(faixas[i][0]).toBeGreaterThanOrEqual(faixas[i - 1][1]);
  });
  it('não bota móvel alto na frente da porta', () => {
    const c = novaCasa(0, 0); for (const k of ['sofa', 'comoda', 'estante', 'planta', 'caixa_som']) comprar(c, k, 1, 1);
    for (const h of [0, 3, 4]) for (const r of montarCasa(c, h).comodos) { const porta = CENA_CASA.fundos[r.fundo].porta; if (!porta) continue;
      for (const p of r.pecas.filter(q => q.camada === 'chao')) expect(p.x - p.ax + p.w <= porta[0] || p.x - p.ax >= porta[1]).toBe(true); }
  });
  it('profundidade: parede atrás, tapete, chão, e o que fica em cima vem depois do apoio', () => {
    const c = novaCasa(0, 4); for (const k of ['tv', 'comoda', 'ar', 'tapete', 'sofa', 'micro']) comprar(c, k, 1, 1);
    for (const r of montarCasa(c, 4).comodos) {
      const z = (k: string) => r.pecas.find(p => p.k === k && p.camada !== 'cadeira')?.z;
      if (z('ar') !== undefined && z('sofa') !== undefined) expect(z('ar')!).toBeLessThan(z('sofa')!);
      if (z('tapete') !== undefined && z('sofa') !== undefined) expect(z('tapete')!).toBeLessThan(z('sofa')!);
      if (z('tv') !== undefined && z('comoda') !== undefined) expect(z('tv')!).toBeGreaterThan(z('comoda')!);
      for (let i = 1; i < r.pecas.length; i++) expect(r.pecas[i].z).toBeGreaterThanOrEqual(r.pecas[i - 1].z);
    }
  });
  it('arrumação é por moradia, sobrevive à mudança e à recarga', () => {
    const c = novaCasa(0, 3); comprar(c, 'sofa', 1, 1);
    const q = montarCasa(c, 3).comodos.find(r => r.id === 'quarto')!; const o0 = q.pecas.filter(p => p.camada === 'chao').sort((a, b) => a.x - b.x).map(p => p.k);
    expect(moverMovel(c, 3, o0[0], 1)).toBe(true);
    const o1 = montarCasa(c, 3).comodos.find(r => r.id === 'quarto')!.pecas.filter(p => p.camada === 'chao').sort((a, b) => a.x - b.x).map(p => p.k);
    expect(o1[0]).toBe(o0[1]); expect(o1[1]).toBe(o0[0]);
    alternarGuardado(c, 2, 'sofa'); // arrumação da kitnet não mexe na casa
    expect(naCena(c, 3)).toContain('sofa'); expect(naCena(c, 2)).not.toContain('sofa');
    const re: Casa = JSON.parse(JSON.stringify(c));
    expect(JSON.stringify(montarCasa(re, 3))).toBe(JSON.stringify(montarCasa(c, 3)));
    expect(JSON.stringify(montarCasa(re, 2))).toBe(JSON.stringify(montarCasa(c, 2)));
  });
  it('reforma de pintura e piso troca o fundo da casa simples pelo reformado', () => {
    expect(comodosDa(0)[0].fundo).toBe('casa_popular'); expect(comodosDa(0, { pintura: 2, piso: 1 })[0].fundo).toBe('sala_reformada');
  });
  it('conforto separa estrutura e móveis e a soma bate com o total', () => {
    const c = novaCasa(0, 3); c.ref.pintura = 1; const P = confortoPartes(c, 1);
    expect(P.estrutura).toBeGreaterThan(0); expect(P.moveis).toBeGreaterThan(0);
    expect(Math.abs(P.estrutura + P.moveis - conforto(c, 1))).toBeLessThanOrEqual(1);
    expect(confortoPartes(vazia(), 1).moveis).toBe(0);
  });
  it('save antigo sem arrumação monta igual e não grava nada só por olhar', () => {
    const c = novaCasa(0, 0); delete c.lay; montarCasa(c, 0); expect(c.lay).toBeUndefined();
  });
});

describe('arte dos lotes 06 e 07', () => {
  const raiz = 'assets/ui';
  it('todo móvel com desenho aponta pra um PNG que existe e com o tamanho do manifesto', async () => {
    for (const [k, A] of Object.entries(CENA_CASA.arte)) {
      const f = join(raiz, 'casa06/moveis', `${A.s}.png`); expect(existsSync(f), k).toBe(true);
      const m = await sharp(f).metadata(); expect([m.width, m.height], k).toEqual([A.w, A.h]);
      expect(A.ax).toBeLessThan(A.w); expect(A.ay).toBe(A.h - 1);
    }
    for (const f of Object.keys(CENA_CASA.fundos)) expect(existsSync(join(raiz, 'casa06/fundos', `${f}.png`)), f).toBe(true);
  });
  it('PNGs importados são RGBA com alfa binário', async () => {
    const pastas = ['casa06/moveis', 'casa06/fundos', 'casa06/icones', 'casa06/veiculos', 'lote07/props', 'lote07/icones/moveis', 'lote07/icones/reacoes', 'lote07/icones/bairro', 'lote07/icones/apps'];
    let n = 0;
    for (const p of pastas) for (const f of readdirSync(join(raiz, p)).filter(x => x.endsWith('.png'))) {
      const { data, info } = await sharp(join(raiz, p, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect(info.channels).toBe(4); let ruim = 0; for (let i = 3; i < data.length; i += 4) if (data[i] !== 0 && data[i] !== 255) ruim++;
      expect(ruim, `${p}/${f}`).toBe(0); n++;
    }
    expect(n).toBeGreaterThan(100);
  });
  it('a procedência registra cada arquivo novo', () => {
    const y = readFileSync('assets/provenance.yaml', 'utf8');
    for (const p of ['casa06/moveis/sofa_tecido.png', 'lote07/props/aquario.png', 'lote07/molduras/celular.png']) expect(y).toContain(`assets/ui/${p}`);
  });
});

describe('ícones de bairro do lote 07', () => {
  it('cada ícone aponta só pra acontecimentos que existem, sem repetir, e o arquivo existe', async () => {
    const B = JSON.parse(readFileSync('data/bairros_mundo.json', 'utf8')); const ids = new Set(B.coletivos.map((c: { id: string }) => c.id));
    const M = B.icones_lote07 as Record<string, string[] | string>; const vistos: string[] = [];
    const ics = Object.keys(M).filter(k => k !== 'LEIA'); expect(ics.sort()).toEqual(['comercio_aberto', 'enchente', 'festa_bairro', 'obra_publica', 'seguranca_bairro']);
    for (const k of ics) { for (const t of [16, 32]) expect(existsSync(join('assets/ui/lote07/icones/bairro', `${k}_${t}.png`)), k).toBe(true);
      for (const id of M[k] as string[]) { expect(ids.has(id), id).toBe(true); expect(vistos).not.toContain(id); vistos.push(id); } }
  });
});
