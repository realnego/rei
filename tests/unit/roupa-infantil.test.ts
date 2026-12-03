/**
 * Lote 04C — guarda-roupa dos filhos: kit pela condição da família, farda na escola, ocasião do mês,
 * clima, preferência sem obrigação, crescimento (a peça troca de molde) e motor desenhando a peça certa.
 */
import { describe, it, expect } from 'vitest';
import { kitInicial, ocasiaoAgora, roupaDaOcasiao, visualInfantil, comprarInfantil, pecaInfantil, PECAS_INFANTIS } from '../../src/game/roupa-infantil';
import { PALETA } from '../../src/game/equipamento';
import { visualDe } from '../../src/arte/v2/traduzir';
import { compativel, planejar, type Manifesto } from '../../src/arte/v2/regras';
import MANIFESTO from '../../assets/personagens2/manifesto.json';

const M = MANIFESTO as unknown as Manifesto;
const MOLDES = { 5: 'crianca_pequena', 9: 'crianca', 14: 'adolescente' } as const;

describe('peças e moldes', () => {
  it('toda peça infantil aponta pra itens que existem, só pros moldes infantis e de 3 a 17 anos', () => {
    for (const i of PECAS_INFANTIS) for (const id of Object.values(i.v2)) { expect(M.itens[id], id).toBeTruthy(); expect(M.itens[id].idade).toEqual([3, 17]);
      for (const c of ['masc_padrao_adulto', 'fem_padrao_adulto', 'masc_padrao_idoso']) expect(compativel(M, id, c, 30)).toBe(false); }
  });
  it('regata e chinelo recortam a camada do corpo (somem manga e tênis da roupa-base) e pintam a pele à parte', () => {
    for (const id of ['regata_infantil', 'regata_infantil_crianca', 'chinelo_infantil_adolescente_fem']) { const it = M.itens[id]; expect(it.recorta?.[0].camada).toBe('corpo'); expect(it.partes[0].tinta?.map(t => t.canal)).toEqual(['roupa', 'pele']); }
  });
  it('vestido substitui a parte de baixo', () => { expect(M.itens.vestido_infantil.substitui).toEqual(['roupa_baixo']); });
});

describe('guarda-roupa', () => {
  it('família com mais condição dá mais peças; farda só com idade de escola', () => {
    expect(kitInicial(200000, 9, 'a', PALETA).tem.length).toBeGreaterThan(kitInicial(500, 9, 'a', PALETA).tem.length);
    expect(kitInicial(500, 4, 'a', PALETA).tem.some(id => pecaInfantil(id)!.farda)).toBe(false);
    expect(kitInicial(500, 8, 'a', PALETA).tem).toContain('ki_farda_camisa');
  });
  it('ocasião: escola em dia letivo de manhã/tarde, casa à noite, férias sem escola', () => {
    const c = { idade: 9, estuda: true, sem: 'x' };
    expect(ocasiaoAgora({ ...c, mes: 3, periodo: 'manha' })).toBe('escola');
    expect(ocasiaoAgora({ ...c, mes: 3, periodo: 'noite' })).toBe('casa');
    expect(ocasiaoAgora({ ...c, mes: 0, periodo: 'manha' })).not.toBe('escola');
    expect(ocasiaoAgora({ ...c, idade: 4, mes: 3, periodo: 'manha' })).not.toBe('escola');
  });
  it('na escola vai de farda; sem farda, vai com roupa comum; em casa de chinelo', () => {
    const g = kitInicial(200000, 9, 'b', PALETA);
    const e = roupaDaOcasiao(g, 'escola', 'limpo', 'm', 's'); expect(pecaInfantil(e.cima!)!.farda).toBe(true); expect(pecaInfantil(e.baixo!)!.farda).toBe(true);
    const sem = roupaDaOcasiao({ ...g, tem: g.tem.filter(id => !pecaInfantil(id)!.farda) }, 'escola', 'limpo', 'm', 's'); expect(pecaInfantil(sem.cima ?? sem.inteira!)!.farda).toBeFalsy();
    expect(roupaDaOcasiao(g, 'casa', 'limpo', 'f', 's').pes).toBe('ki_chinelo');
  });
  it('chuva puxa moletom ou calça; preferência só pesa (menino também pode usar saia da farda)', () => {
    const g = kitInicial(200000, 9, 'c', PALETA); let frio = 0, saia = 0, quente = 0;
    for (let k = 0; k < 200; k++) { const r = roupaDaOcasiao(g, 'passeio', 'chuva', 'm', 'p' + k); if (r.cima === 'ki_moletom' || r.baixo === 'ki_calca') frio++; const q = roupaDaOcasiao(g, 'passeio', 'limpo', 'm', 'p' + k); if (q.cima === 'ki_moletom' || q.baixo === 'ki_calca') quente++; if (roupaDaOcasiao(g, 'escola', 'limpo', 'm', 'q' + k).baixo === 'ki_farda_saia') saia++; }
    expect(frio).toBeGreaterThan(100); expect(quente).toBe(0); expect(saia).toBeGreaterThan(0); expect(saia).toBeLessThan(100);
  });
  it('peça bloqueada (regata, arte em correção) fica fora do kit, das roupas automáticas e da compra', () => {
    expect(PECAS_INFANTIS.some(i => i.id === 'ki_regata')).toBe(false); expect(kitInicial(999999, 9, 'r', PALETA).tem).not.toContain('ki_regata');
    expect(comprarInfantil({ tem: [], cores: {} }, 'ki_regata').tem).toEqual([]);
    expect(roupaDaOcasiao({ tem: ['ki_regata', 'ki_camiseta', 'ki_short', 'ki_tenis'], cores: {} }, 'esporte', 'limpo', 'm', 'x').cima).toBe('ki_camiseta');
  });
  it('comprar não duplica e guarda a cor', () => {
    const g = comprarInfantil({ tem: [], cores: {} }, 'ki_short', PALETA[3]); expect(g.cores.ki_short).toBe(PALETA[3]); expect(comprarInfantil(g, 'ki_short').tem).toEqual(['ki_short']);
  });
});

describe('no motor: a mesma roupa acompanha o crescimento', () => {
  it('regata e chinelo pegam a variante do molde certo em cada idade; a camiseta é a mesma peça', () => {
    const g = { tem: ['ki_regata', 'ki_short', 'ki_chinelo'], cores: { ki_regata: PALETA[7] } }, roupa = visualInfantil(g, { cima: 'ki_regata', baixo: 'ki_short', pes: 'ki_chinelo' });
    for (const [a, molde] of Object.entries(MOLDES)) for (const sx of ['m', 'f']) {
      const v = visualDe(M, { g: sx, sk: 2, kidA: +a, n: 'k', roupa })!; const md = molde === 'adolescente' ? (sx === 'm' ? 'adolescente_masc' : 'adolescente_fem') : molde;
      expect(M.itens[v.itens.roupa_cima].moldes).toContain(md); expect(M.itens[v.itens.calcado].moldes).toContain(md); expect(v.itens.roupa_baixo).toBe('short_infantil');
      expect(planejar(M, v).recortes.length).toBe(2);
    }
  });
  it('vestido em adolescente menino não tem arte: fica a roupa-base, sem esticar a peça de outro molde', () => {
    const roupa = visualInfantil({ tem: ['ki_vestido'], cores: {} }, { inteira: 'ki_vestido' });
    expect(visualDe(M, { g: 'm', sk: 2, kidA: 14, n: 'k', roupa })!.itens.roupa_cima).not.toBe('vestido_infantil');
    expect(visualDe(M, { g: 'f', sk: 2, kidA: 14, n: 'k', roupa })!.itens.roupa_cima).toBe('vestido_infantil');
  });
});
