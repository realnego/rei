// Vitest: as regras de economia de src/game/, no Node, sem navegador. Os valores vêm de
// data/economia_regras.json; um número literal só onde o número exato é o ponto (uma fronteira).
import { describe, expect, it } from 'vitest';
import R from '../../data/economia_regras.json';
import {
  aliquotaInss, clamp, comInflacao, custoDeVida, inflacaoDoMes, jurosEmprestimo, jurosPorScore, tituloDaVida,
} from '../../src/game/economia';

describe('clamp', () => {
  it('limita à escala 0–100 por padrão', () => {
    expect(clamp(-5)).toBe(0);
    expect(clamp(140)).toBe(100);
    expect(clamp(42)).toBe(42);
    expect(clamp(7, 10, 20)).toBe(10);
  });
});

describe('inflação', () => {
  it('um ano de inflação composta mês a mês', () => {
    let infl = 1;
    for (let m = 0; m < 12; m++) infl = inflacaoDoMes(infl);
    expect(infl).toBeCloseTo(R.inflacao_mensal ** 12, 12);
  });

  it('corrige preços e arredonda pro real', () => {
    expect(comInflacao(1500, 1)).toBe(1500);
    expect(comInflacao(1000, 1.0038)).toBe(1004);
  });
});

describe('juros do banco', () => {
  it('cada faixa de score tem o juro da tabela, e a fronteira entra na faixa', () => {
    for (const f of R.juros_por_score) {
      expect(jurosPorScore(f.score_min)).toBe(f.juros);
      expect(jurosPorScore(f.score_min - 1)).not.toBe(f.juros);
    }
    expect(jurosPorScore(0)).toBe(R.juros_score_baixo);
  });

  it('score maior nunca paga juro maior', () => {
    for (let sc = 0; sc < 1000; sc += 10) expect(jurosPorScore(sc + 10)).toBeLessThanOrEqual(jurosPorScore(sc));
  });

  it('consignado tem desconto com piso; habitacional é fixo; o resto é pessoal', () => {
    const topo = R.juros_por_score[0];
    expect(jurosEmprestimo('c', topo.score_min)).toBe(Math.max(R.consignado_piso, topo.juros - R.consignado_desconto));
    expect(jurosEmprestimo('c', 0)).toBeCloseTo(R.juros_score_baixo - R.consignado_desconto, 12);
    expect(jurosEmprestimo('h', 0)).toBe(R.habitacional);
    expect(jurosEmprestimo('p', 650)).toBe(jurosPorScore(650));
  });
});

describe('INSS', () => {
  it('as faixas sobem com a inflação', () => {
    const f = R.inss_faixas[0];
    expect(aliquotaInss(f.ate, 1)).toBe(f.aliquota);
    expect(aliquotaInss(f.ate + 1, 1)).toBe(R.inss_faixas[1].aliquota);
    expect(aliquotaInss(f.ate + 1, 1.1)).toBe(f.aliquota);
    expect(aliquotaInss(1e9, 1)).toBe(R.inss_teto);
  });
});

describe('custo de vida', () => {
  const C = R.custo_de_vida;
  it('sozinho, de ônibus, numa casa sem aluguel', () => {
    const c = custoDeVida({ bills: 200, rent: 0 }, 0, false, null, 1);
    expect(c.food).toBe(C.comida_base);
    expect(c.trans).toBe(C.transporte_onibus);
    expect(c.total).toBe(C.comida_base + C.transporte_onibus + 200);
  });

  it('filhos e parceiro aumentam comida e escola; moto custa menos que carro', () => {
    const c = custoDeVida({ bills: 0, rent: 900 }, 2, true, { moto: true }, 1);
    expect(c.food).toBe(Math.round(C.comida_base * (1 + 2 * C.comida_por_filho + C.comida_parceiro_junto)));
    expect(c.school).toBe(2 * C.escola_por_filho);
    expect(c.trans).toBe(C.transporte_moto);
    expect(custoDeVida({ bills: 0, rent: 0 }, 0, false, { moto: false }, 1).trans).toBe(C.transporte_carro);
    expect(c.total).toBe(c.food + c.trans + c.bills + c.rent + c.school);
  });
});

describe('título no fim da vida', () => {
  const fim = { bosses: 0, pastorExit: false, cause: 'saude' };
  it('pelo patrimônio, da maior faixa pra menor', () => {
    for (const t of R.titulos) expect(tituloDaVida(t.patrimonio_min, fim, 1)).toBe(t.titulo);
    expect(tituloDaVida(-1, fim, 1)).toBe(R.titulos_especiais.morreu_devendo);
  });

  it('derrubar os chefes e sair pela fé vêm antes do patrimônio', () => {
    expect(tituloDaVida(-1, { ...fim, bosses: R.titulo_dono_de_recife_chefes }, 1)).toBe(R.titulos_especiais.dono_de_recife);
    expect(tituloDaVida(1e9, { ...fim, pastorExit: true }, 1)).toBe(R.titulos_especiais.saiu_pela_fe);
    expect(tituloDaVida(R.titulo_aposentou_patrimonio_min, { ...fim, cause: 'aposentou' }, 1)).toBe(R.titulos_especiais.lenda_aposentada);
  });
});
