/**
 * Lote 04E — vestuário masculino, unissex, uniformes de trabalho (só no expediente), uniforme da cadeia
 * (sempre que preso, guarda-roupa intacto), joias e aliança. Lote 04F — correções sem mexer nos metadados.
 */
import { describe, it, expect } from 'vitest';
import { ITENS, item, guardar, vestir, visualDe as roupaVisual } from '../../src/game/equipamento';
import { LOJAS, vende } from '../../src/game/lojas';
import { UNIFORMES, uniformeDaCarreira, uniformeDaProfissao, trabalhoDe, noTurno } from '../../src/game/uniformes';
import { visualDe } from '../../src/arte/v2/traduzir';
import { compativel, planejar, type Manifesto } from '../../src/arte/v2/regras';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const M = MANIFESTO as unknown as Manifesto;
const ter = (...ids: string[]) => ids.reduce((g, id) => vestir(guardar(g, id), id), { tem: [] as string[], veste: {} });
const LOTE = Object.keys(M.itens).filter(id => ['regata_canelada', 'calca_social', 'blazer', 'uniforme_prisional', 'jaleco_branco', 'alianca_ouro', 'tornozeleira_prata', 'bone_aba_reta', 'oculos_grau_redondo', 'jardineira_jeans', 'mochila_costas', 'touca_cozinha'].includes(id));

describe('peças do 04E', () => {
  it('só adultos (inclusive óculos e chapéus por âncora); idosos do mesmo molde vestem', () => {
    expect(LOTE.length).toBe(12);
    for (const id of LOTE) { expect(M.itens[id].idade).toEqual([18, 110]); expect(compativel(M, id, 'crianca_m', 9), id).toBe(false); expect(compativel(M, id, 'adolescente_m', 15), id).toBe(false); expect(compativel(M, id, 'masc_padrao_idoso', 70), id).toBe(true); }
  });
  it('catálogo sem ids repetidos; uniformes fora da loja; o resto vendido em alguma loja', () => {
    const ids = ITENS.map(i => i.id); expect(new Set(ids).size).toBe(ids.length);
    for (const u of Object.values(UNIFORMES)) for (const p of u.pecas) expect(ITENS.some(i => i.v2 && Object.values(i.v2).includes(p)), p).toBe(false);
    for (const id of ['u_regata_canelada', 'u_calca_social', 'u_blazer', 'u_gravata_lisa', 'u_sapato_social', 'u_anel_prata', 'u_alianca_ouro', 'u_tornozeleira_prata', 'u_mochila_costas', 'u_bucket_hat']) { const i = item(id)!; expect(i, id).toBeTruthy(); expect(LOJAS.some(l => vende(l, i, 'm')), id).toBe(true); }
  });
  it('jardineira tira a camisa (traz camiseta própria) e o compositor esconde a parte de cima', () => {
    const g = ter('u_camiseta_larga', 'u_jardineira_jeans'); expect(g.veste.camisa).toBeUndefined();
    const v = visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'j', roupa: roupaVisual(ter('u_camiseta_larga', 'u_jardineira_jeans', 'u_tenis_cano_baixo')) })!;
    expect(v.itens.roupa_baixo).toBe('jardineira_jeans'); expect(planejar(M, v).ops.some(o => o.camada === 'roupa_cima')).toBe(false);
  });
  it('joias e acessórios de lugares diferentes juntos', () => {
    const v = visualDe(M, { g: 'm', sk: 4, ageV: 35, n: 'k', roupa: roupaVisual(ter('u_camisa_botao_manga_curta', 'u_calca_social', 'u_sapato_social', 'u_anel_ouro', 'u_tornozeleira_prata', 'u_relogio_analogico_ouro', 'u_corrente_fina_ouro', 'u_oculos_escuro_aviador', 'u_bucket_hat', 'u_mochila_costas')) })!;
    for (const s of ['anel', 'tornozeleira', 'relogio', 'corrente', 'oculos', 'chapeu', 'bolsa']) expect(v.itens[s], s).toBeTruthy();
  });
});

describe('uniformes de trabalho', () => {
  it('carreira e profissão escolhem o uniforme', () => {
    expect(uniformeDaCarreira('pm')).toBe('policia'); expect(uniformeDaCarreira('cozinha')).toBe('cozinha'); expect(uniformeDaCarreira('dev')).toBeNull();
    expect(uniformeDaProfissao('enfermeira')).toBe('enfermagem'); expect(uniformeDaProfissao('gari')).toBe('gari'); expect(uniformeDaProfissao('dentista')).toBe('jaleco'); expect(uniformeDaProfissao('programador(a)')).toBeNull();
  });
  it('no turno usa o uniforme (cozinha com touca); na folga volta a roupa pessoal; o guarda-roupa não muda', () => {
    const opc = { trabalho: (f: Record<string, unknown>) => trabalhoDe(f as never, (f as { per?: string }).per ?? 'tarde') };
    const roupa = roupaVisual(ter('u_camiseta_larga', 'u_bermuda_jeans', 'u_tenis_cano_baixo'));
    const turno = visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'c', uni: 'cozinha', per: 'manha', roupa }, opc)!;
    expect(turno.itens.uniforme).toBe('uniforme_cozinha'); expect(turno.itens.chapeu).toBe('touca_cozinha'); expect(planejar(M, turno).ops.some(o => o.item === 'camiseta_larga')).toBe(false);
    const folga = visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'c', uni: 'cozinha', per: 'noite', roupa }, opc)!;
    expect(folga.itens.uniforme).toBeUndefined(); expect(folga.itens.roupa_cima).toBe('camiseta_larga');
  });
  it('jaleco mantém a parte de baixo', () => {
    const v = visualDe(M, { g: 'f', sk: 3, ageV: 40, n: 'd', uni: 'jaleco' }, { trabalho: f => trabalhoDe(f as never, 'manha') })!;
    expect(v.itens.uniforme).toBe('jaleco_branco'); expect(planejar(M, v).ops.some(o => o.camada === 'roupa_baixo')).toBe(true);
  });
  it('NPC que o visual antigo vestia de médico/polícia tira o uniforme na folga', () => {
    const noite = visualDe(M, { g: 'm', sk: 2, ageV: 40, n: 'pm', acc: ['cop'] }, { trabalho: f => trabalhoDe(f as never, 'noite') })!;
    const dia = visualDe(M, { g: 'm', sk: 2, ageV: 40, n: 'pm', acc: ['cop'] }, { trabalho: f => trabalhoDe(f as never, 'madrugada') })!;
    expect(noTurno('policia', 'noite')).toBe(true); expect(noite.itens.uniforme).toBe('farda_policial_ficticia'); expect(dia.itens.uniforme).toBeUndefined(); expect(dia.itens.roupa_cima).toBeTruthy();
  });
  it('menor de idade não veste uniforme de trabalho', () => {
    expect(visualDe(M, { g: 'm', sk: 2, kidA: 15, n: 't', uni: 'gari' }, { trabalho: f => trabalhoDe(f as never, 'manha') })!.itens.uniforme).toBeUndefined();
  });
});

describe('uniforme da cadeia', () => {
  it('preso usa camiseta listrada e calça bege (um item só), por cima de tudo, e o guarda-roupa continua guardado', () => {
    const g = ter('u_moletom_capuz', 'u_calca_cargo', 'u_tenis_preto_branco', 'u_corrente_grumet_ouro'); const roupa = roupaVisual(g);
    for (const sx of ['m', 'f']) { const v = visualDe(M, { g: sx, sk: 2, ageV: 30, n: 'p', acc: ['stripes'], roupa }, { trabalho: f => trabalhoDe(f as never, 'manha') })!;
      expect(v.itens.uniforme).toBe('uniforme_prisional'); const ops = planejar(M, v).ops; expect(ops.some(o => o.item === 'moletom_capuz' || o.item === 'calca_cargo')).toBe(false); }
    const solto = visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'p', roupa })!; expect(solto.itens.roupa_cima).toBe('moletom_capuz'); expect(g.tem).toContain('u_moletom_capuz');
  });
  it('o uniforme da cadeia não sai na folga do trabalho', () => {
    const v = visualDe(M, { g: 'm', sk: 2, ageV: 30, n: 'p', acc: ['stripes'], uni: 'gari' }, { trabalho: f => trabalhoDe(f as never, 'noite') })!; expect(v.itens.uniforme).toBe('uniforme_prisional');
  });
});

describe('pulseiras corrigidas no 05A', () => {
  it('voltam pra loja (joalheria e bijuteria)', () => { for (const id of ['u_pulseira_grumet_ouro', 'u_pulseira_prata']) { const i = item(id)!; expect(i, id).toBeTruthy(); expect(LOJAS.some(l => vende(l, i, 'm')), id).toBe(true); } });
});

describe('correções do 04F', () => {
  it('itens corrigidos mantêm metadados recentes (cabelo unissex com degraus; boné que corta o cabelo)', () => {
    expect(M.itens.cabelo_rabo_cavalo_liso.sexo).toBe('*'); expect(M.itens.cabelo_rabo_cavalo_liso.partes[0].tinta?.[0].degraus?.length).toBe(7);
    expect(M.itens.jaqueta_college_kebrada).toBeTruthy(); expect(M.itens.bermuda_tactel.equivale).toContain('baixo:bermuda');
  });
});
