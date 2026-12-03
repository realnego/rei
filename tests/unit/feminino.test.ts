/**
 * Lote 04D — vestuário feminino adulto: 31 peças no molde feminino (adultas e idosas, nunca crianças),
 * peças inteiras cobrindo a parte de baixo, calçados abertos sem apagar o pé, faixa sem cortar o cabelo,
 * catálogo e lojas, e NPCs mulheres usando vestido e saia pelo estilo.
 */
import { describe, it, expect } from 'vitest';
import { ITENS, item, guardar, vestir, visualDe as roupaVisual } from '../../src/game/equipamento';
import { LOJAS, vende } from '../../src/game/lojas';
import { visualDe } from '../../src/arte/v2/traduzir';
import { compativel, planejar, type Manifesto } from '../../src/arte/v2/regras';
import MANIFESTO from '../../assets/personagens2/manifesto.json';
import NPC from '../../data/estilos_npc.json';

const M = MANIFESTO as unknown as Manifesto;
const LOTE = ['vestido_alca_curto', 'vestido_midi_estampado', 'vestido_tubinho', 'vestido_longo_alca', 'saia_jeans_curta', 'saia_midi_plissada', 'short_saia', 'blusa_alca_fina', 'blusa_ciganinha', 'top_esportivo', 'camisa_social_feminina', 'body_manga_longa', 'cardiga_aberto', 'kimono_estampado', 'saida_de_praia', 'legging', 'calca_pantalona', 'short_cintura_alta', 'macacao_jeans', 'maio_liso', 'rasteirinha', 'sandalia_salto_bloco', 'sapatilha', 'tamanco_plataforma', 'tenis_plataforma', 'brinco_argola_ouro', 'brinco_pequeno_prata', 'bolsa_transversal', 'bolsa_de_mao', 'faixa_cabelo', 'oculos_gatinho'];
const ter = (...ids: string[]) => ids.reduce((g, id) => vestir(guardar(g, id), id), { tem: [] as string[], veste: {} });

describe('as 31 peças', () => {
  it('todas no manifesto, femininas, e só em adultas e idosas (nunca em criança, mesmo as por âncora)', () => {
    expect(LOTE.length).toBe(31);
    for (const id of LOTE) { expect(M.itens[id], id).toBeTruthy(); expect(M.itens[id].sexo).toBe('f');
      expect(compativel(M, id, 'fem_padrao_adulto', 30), id).toBe(true); expect(compativel(M, id, 'fem_padrao_idoso', 70), id).toBe(true);
      for (const c of ['crianca_f', 'adolescente_f', 'masc_padrao_adulto']) expect(compativel(M, id, c, c.startsWith('masc') ? 30 : 14), id + '@' + c).toBe(false); }
  });
  it('vestidos, macacão e maiô substituem a parte de baixo: nenhuma calça aparece por baixo', () => {
    for (const id of ['vestido_alca_curto', 'vestido_midi_estampado', 'vestido_tubinho', 'vestido_longo_alca', 'macacao_jeans', 'maio_liso']) {
      const v = visualDe(M, { g: 'f', sk: 2, ageV: 30, n: 'x', roupa: roupaVisual(ter('u_calca_jeans_reta', 'u_' + id)) })!;
      expect(v.itens.roupa_cima).toBe(id); expect(planejar(M, v).ops.some(o => o.camada === 'roupa_baixo'), id).toBe(false);
    }
  });
  it('calçados abertos não apagam o pé; fechados podem', () => {
    for (const id of ['rasteirinha', 'sandalia_salto_bloco', 'tamanco_plataforma']) expect(M.itens[id].esconde_corpo ?? []).not.toContain('pes');
  });
  it('a faixa de cabelo não corta o penteado (ao contrário do boné)', () => {
    expect(M.itens.faixa_cabelo.corta_acima).toBeUndefined(); expect(M.itens.faixa_cabelo.recorta).toBeUndefined();
  });
});

describe('guarda-roupa, catálogo e lojas', () => {
  it('31 peças no catálogo, 22 tingíveis e 9 de cor fixa, todas vendidas em alguma loja (pra quem tem corpo feminino)', () => {
    const cat = LOTE.map(id => item('u_' + id)!); expect(cat.every(Boolean)).toBe(true);
    expect(cat.filter(i => i.tintavel).length).toBe(22); expect(cat.filter(i => !i.tintavel).length).toBe(9);
    for (const i of cat) { expect(LOJAS.some(l => vende(l, i, 'f')), i.id).toBe(true); expect(LOJAS.some(l => vende(l, i, 'm')), i.id).toBe(false); }
  });
  it('vestir vestido tira a calça; vestir calça tira o vestido; acessórios juntos com corrente e relógio', () => {
    let g = ter('u_calca_jeans_reta', 'u_vestido_tubinho'); expect(g.veste.calca).toBeUndefined(); expect(g.veste.camisa).toBe('u_vestido_tubinho');
    g = vestir(g, 'u_calca_jeans_reta'); expect(g.veste.camisa).toBeUndefined();
    const t = ter('u_vestido_alca_curto', 'u_bolsa_de_mao', 'u_brinco_argola_ouro', 'u_oculos_gatinho', 'u_corrente_fina_ouro', 'u_relogio_analogico_aco', 'u_sandalia_salto_bloco');
    const v = visualDe(M, { g: 'f', sk: 3, ageV: 28, n: 'y', roupa: roupaVisual(t) })!;
    for (const s of ['roupa_cima', 'bolsa', 'brinco', 'oculos', 'corrente', 'relogio', 'calcado']) expect(v.itens[s], s).toBeTruthy();
  });
  it('brinco de ouro e de prata são joias (entram no patrimônio)', () => { expect(item('u_brinco_argola_ouro')!.joia).toBe(true); expect(item('u_brinco_pequeno_prata')!.material).toBe('prata'); });
});

describe('NPCs mulheres', () => {
  it('quem pede peça sem arte (jaleco) não cai em maiô, vestido nem saída de praia', () => {
    for (let k = 0; k < 120; k++) { const v = visualDe(M, { g: 'f', sk: k % 6, ageV: 35, n: 'enf' + k, acc: ['doc'] })!; const c = M.itens[v.itens.roupa_cima ?? v.itens.uniforme]; if (c) { expect(c.categoria).not.toBe('maio'); expect(c.substitui ?? []).not.toContain('roupa_baixo'); } }
  });
  it('parte usa vestido ou saia, fixo por pessoa, e o estilo escolhe a peça; homens e meninas não', () => {
    const opc = { feminino: (NPC as unknown as { feminino: { vestido: number; saia: number } }).feminino };
    let vest = 0, saia = 0; const vistos = new Set<string>();
    for (let k = 0; k < 400; k++) { const v = visualDe(M, { g: 'f', sk: k % 6, ageV: 25 + (k % 50), n: 'm' + k }, opc)!; const c = M.itens[v.itens.roupa_cima], b = v.itens.roupa_baixo && M.itens[v.itens.roupa_baixo];
      if (c?.substitui?.includes('roupa_baixo')) { vest++; vistos.add(v.itens.roupa_cima); } else if (b && b.categoria === 'saia') { saia++; vistos.add(v.itens.roupa_baixo); }
      expect(visualDe(M, { g: 'f', sk: k % 6, ageV: 25 + (k % 50), n: 'm' + k }, opc)!.itens.roupa_cima).toBe(v.itens.roupa_cima); }
    expect(vest).toBeGreaterThan(40); expect(saia).toBeGreaterThan(20); expect(vistos.size).toBeGreaterThan(4);
    for (let k = 0; k < 50; k++) { expect(M.itens[visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'h' + k }, opc)!.itens.roupa_cima]?.sexo).not.toBe('f'); const kid = visualDe(M, { g: 'f', sk: 2, kidA: 9, n: 'k' + k }, opc)!; expect(LOTE).not.toContain(kid.itens.roupa_cima); }
  });
});
