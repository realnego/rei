/**
 * Lote 05A — correções de arte: pulseiras contornando só o pulso, regatas infantis com o braço do corpo,
 * capacete de obra (profissões da construção civil, só no expediente; diferente do capacete de moto).
 */
import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { join } from 'node:path';
import { visualDe } from '../../src/arte/v2/traduzir';
import { compativel, type Manifesto } from '../../src/arte/v2/regras';
import { uniformeDaCarreira, uniformeDaProfissao, uniformeDaMarca, trabalhoDe } from '../../src/game/uniformes';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const M = MANIFESTO as unknown as Manifesto, JOGO = join(import.meta.dirname, '../../assets/personagens2/jogo');
/** Caixa ocupada (pixels opacos) de uma imagem do jogo, em coordenadas do jogo (mestre ÷ 4). */
async function caixa(arq: string) {
  const { data, info } = await sharp(join(JOGO, arq)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

describe('pulseiras (05A)', () => {
  for (const id of ['pulseira_grumet_ouro', 'pulseira_prata']) for (const [molde, corpo] of [['masc_padrao', 'masc_padrao_adulto'], ['fem_padrao', 'fem_padrao_adulto']] as const) {
    it(`${id} (${molde}) contorna só o pulso, sem atravessar o corpo`, async () => {
      const c = await caixa(M.itens[id].partes[0].arquivos[molde]), p = M.corpos[corpo].ancoras!.pulso_e;
      expect(c.w).toBeLessThanOrEqual(16); expect(c.h).toBeLessThanOrEqual(6); // ~40 px no mestre: largura do pulso
      expect(Math.abs((c.x0 + c.x1) / 2 - p.x / 4)).toBeLessThanOrEqual(6); expect(Math.abs((c.y0 + c.y1) / 2 - p.y / 4)).toBeLessThanOrEqual(6);
    });
  }
});

describe('pulseira com relógio', () => {
  it('vai pro pulso direito (espelho) quando há relógio; sem relógio fica no esquerdo', async () => {
    const f = { g: 'm', sk: 2, ageV: 30, n: 'pr', acc: ['watch'] };
    const v = visualDe(M, f)!; v.itens.pulseira = 'pulseira_prata'; v.itens.relogio = 'relogio_analogico_aco';
    const c = await caixa(M.itens.pulseira_prata_direita.partes[0].arquivos.masc_padrao), d = M.corpos.masc_padrao_adulto.ancoras!.pulso_d;
    expect(Math.abs((c.x0 + c.x1) / 2 - d.x / 4)).toBeLessThanOrEqual(6);
    const r = { ...f, roupa: { v2_pulseira: { '*': 'pulseira_prata' }, v2_relogio: { '*': 'relogio_analogico_aco' } } };
    expect(visualDe(M, r)!.itens.pulseira).toBe('pulseira_prata_direita');
    expect(visualDe(M, { ...f, roupa: { v2_pulseira: { '*': 'pulseira_prata' } } })!.itens.pulseira).toBe('pulseira_prata');
  });
});

describe('regatas infantis (05A)', () => {
  it('as quatro continuam recortando o corpo e pintando a pele à parte, só pra 3–17', () => {
    for (const id of ['regata_infantil', 'regata_infantil_crianca', 'regata_infantil_adolescente_masc', 'regata_infantil_adolescente_fem']) {
      const it = M.itens[id]; expect(it.recorta?.[0].camada, id).toBe('corpo'); expect(it.partes[0].tinta?.map(t => t.canal)).toEqual(['roupa', 'pele']); expect(it.idade).toEqual([3, 17]);
    }
  });
});

describe('capacete de obra (05A)', () => {
  it('peça de adulto, por âncora, cor fixa, que corta o cabelo; o de moto é outra peça', () => {
    const c = M.itens.capacete_obra; expect(c.slot).toBe('chapeu'); expect(c.idade).toEqual([18, 110]); expect(c.partes[0].tinta).toBeUndefined();
    expect(c.corta_acima).toEqual(['cabelo_frente', 'cabelo_tras']); expect(c.equivale).toContain('chapeu:capacete'); expect(M.itens.capacete_moto.equivale ?? []).not.toContain('chapeu:capacete');
    expect(compativel(M, 'capacete_obra', 'crianca_m', 9)).toBe(false); expect(compativel(M, 'capacete_obra', 'fem_padrao_idoso', 64)).toBe(true);
  });
  it('construção civil usa o capacete: carreira do jogador, profissão escrita do NPC e a marca antiga', () => {
    for (const k of ['obra', 'engenheiro', 'sst']) expect(uniformeDaCarreira(k), k).toBe('obra');
    for (const p of ['Pedreiro', 'servente de pedreiro', 'Mestre de obras']) expect(uniformeDaProfissao(p), p).toBe('obra');
    expect(uniformeDaMarca(['hardhat'])).toBe('obra'); expect(uniformeDaCarreira('entregador')).not.toBe('obra');
  });
  it('no turno vai o capacete por cima da roupa pessoal; na folga ele sai e a roupa fica', () => {
    const f = { g: 'm', sk: 3, ageV: 35, n: 'pedreiro-1', acc: ['hardhat'], uni: 'obra' };
    const turno = visualDe(M, f, { trabalho: x => trabalhoDe(x as never, 'manha') })!, folga = visualDe(M, f, { trabalho: x => trabalhoDe(x as never, 'noite') })!;
    expect(turno.itens.chapeu).toBe('capacete_obra'); expect(turno.itens.roupa_cima).toBeTruthy(); expect(turno.itens.uniforme).toBeUndefined();
    expect(folga.itens.chapeu).toBeUndefined(); expect(folga.itens.roupa_cima).toBe(turno.itens.roupa_cima);
  });
  it('menor de idade nunca recebe o capacete', () => {
    const v = visualDe(M, { g: 'm', sk: 3, kidA: 15, n: 'k', acc: ['hardhat'], uni: 'obra' }, { trabalho: x => trabalhoDe(x as never, 'manha') })!;
    expect(v.itens.chapeu).not.toBe('capacete_obra');
  });
});
