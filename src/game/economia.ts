// Regras de economia: preço com inflação, juros do banco, INSS, custo de vida e o título no fim
// da vida. Funções puras: recebem o que precisam e não tocam em DOM, localStorage nem no estado
// global, então os testes rodam no Node. Os números estão em data/economia_regras.json.
// Implementa: design/game-brief.md, Features "Tempo passando" e "Banco"; Goal & fail state (título).
import R from '../../data/economia_regras.json';

export const REGRAS = R;

/** Limita v entre min e max (padrão 0 a 100, a escala das barras de saúde, humor etc.). */
export function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

/** Um valor de jan/2026 corrigido pela inflação acumulada (1 = sem inflação), em reais inteiros. */
export function comInflacao(valor: number, inflacao: number): number {
  return Math.round(valor * inflacao);
}

/** A inflação acumulada depois de passar um mês. */
export function inflacaoDoMes(inflacao: number): number {
  return inflacao * R.inflacao_mensal;
}

/** Juros ao mês do banco para quem tem esse score (quanto maior o score, menor o juro). */
export function jurosPorScore(score: number): number {
  for (const f of R.juros_por_score) if (score >= f.score_min) return f.juros;
  return R.juros_score_baixo;
}

/** Tipo de empréstimo: 'c' consignado, 'h' habitacional, qualquer outro é pessoal. */
export type TipoEmprestimo = 'c' | 'h' | string;

/** Juros ao mês de um empréstimo do tipo dado. */
export function jurosEmprestimo(tipo: TipoEmprestimo, score: number): number {
  if (tipo === 'c') return Math.max(R.consignado_piso, jurosPorScore(score) - R.consignado_desconto);
  if (tipo === 'h') return R.habitacional;
  return jurosPorScore(score);
}

/** Alíquota do INSS para um salário bruto, com as faixas corrigidas pela inflação. */
export function aliquotaInss(bruto: number, inflacao: number): number {
  for (const f of R.inss_faixas) if (bruto <= comInflacao(f.ate, inflacao)) return f.aliquota;
  return R.inss_teto;
}

export interface Moradia {
  /** Contas da casa (luz, água) por mês, em valores de jan/2026. */
  bills: number;
  /** Aluguel por mês, em valores de jan/2026; 0 quando a casa é própria ou da família. */
  rent: number;
}

export interface CustoDeVida {
  food: number;
  trans: number;
  bills: number;
  rent: number;
  school: number;
  total: number;
}

/**
 * O custo de viver um mês: comida (mais filhos e parceiro morando junto comem mais), transporte
 * (ônibus, carro ou moto), contas, aluguel e escola dos filhos, tudo corrigido pela inflação.
 */
export function custoDeVida(
  casa: Moradia,
  filhos: number,
  parceiroMoraJunto: boolean,
  veiculo: { moto: boolean } | null,
  inflacao: number,
): CustoDeVida {
  const C = R.custo_de_vida;
  const P = (x: number) => comInflacao(x, inflacao);
  const food = P(C.comida_base * (1 + filhos * C.comida_por_filho + (parceiroMoraJunto ? C.comida_parceiro_junto : 0)));
  const trans = veiculo ? P(veiculo.moto ? C.transporte_moto : C.transporte_carro) : P(C.transporte_onibus);
  const bills = P(casa.bills);
  const rent = P(casa.rent);
  const school = P(filhos * C.escola_por_filho);
  return { food, trans, bills, rent, school, total: food + trans + bills + rent + school };
}

export interface FimDaVida {
  /** Chefes de facção derrubados. */
  bosses: number;
  /** Saiu da vida pelo caminho do pastor. */
  pastorExit: boolean;
  /** Como a vida acabou: 'saude', 'velhice', 'violencia', 'aposentou'... */
  cause: string;
}

/** O título da tela final, pelo patrimônio e por como a vida acabou. */
export function tituloDaVida(patrimonio: number, fim: FimDaVida, inflacao: number): string {
  const P = (x: number) => comInflacao(x, inflacao);
  if (fim.bosses >= R.titulo_dono_de_recife_chefes) return R.titulos_especiais.dono_de_recife;
  if (fim.pastorExit) return R.titulos_especiais.saiu_pela_fe;
  if (fim.cause === 'aposentou' && patrimonio >= P(R.titulo_aposentou_patrimonio_min)) return R.titulos_especiais.lenda_aposentada;
  for (const t of R.titulos) if (patrimonio >= P(t.patrimonio_min)) return t.titulo;
  return R.titulos_especiais.morreu_devendo;
}
