/**
 * Código penal do jogo: dosimetria em três fases, concurso de crimes, regime inicial, progressão,
 * livramento condicional, substituição por penas alternativas e número de processo no padrão CNJ.
 * Regras e números em data/codigo_penal.json. Tudo puro: sem estado do jogo, testável.
 */
import DADOS from '../../data/codigo_penal.json';

/** Um tipo penal (homicídio, tráfico...). */
export interface TipoPenal {
  n: string; e: string; artigo: string; min_anos: number; max_anos: number;
  violento: boolean; hediondo: boolean; morte: boolean; vara: string;
  por_vitima?: boolean; base: number; aumento?: number; aumento_t?: string; aumento_arma?: number; privilegio?: number; agrava_comando?: boolean;
}
export const CRIMES = DADOS.crimes as Record<string, TipoPenal>;
export const VARAS = DADOS.varas as Record<string, string>;
const D = DADOS.dosimetria, RG = DADOS.regime, PR = DADOS.progressao, LV = DADOS.livramento;

/** O que o juiz sabe sobre o réu e sobre aquele crime. */
export interface Circunstancias {
  /** já tem condenação anterior transitada (antecedentes, art. 59) */
  antecedentes?: boolean;
  /** cometeu o crime depois de já ter sido condenado (art. 61, I) */
  reincidente?: boolean;
  /** tinha menos de 21 anos na data do fato (art. 65, I) */
  menor21?: boolean;
  /** confessou na frente do juiz (art. 65, III, d) */
  confessou?: boolean;
  /** usou arma de fogo */
  arma?: boolean;
  /** quantas vezes / vítimas (concurso material quando o tipo é por vítima) */
  vezes?: number;
  /** de madrugada, emboscada, vítima rendida: circunstância judicial ruim */
  covardia?: boolean;
  /** tiros na cabeça, execução: culpabilidade maior */
  execucao?: boolean;
  /** consequências graves (muitas vítimas, criança na linha de tiro...) */
  consequencias?: boolean;
  /** manda na organização (art. 2º, §3º, Lei 12.850) */
  comando?: boolean;
  /** primário, sem facção, pouca droga: tráfico privilegiado (art. 33, §4º) */
  privilegiado?: boolean;
}

/** Um passo do cálculo, pra mostrar na sentença. */
export interface Passo { fase: 1 | 2 | 3; t: string; meses: number }

/** A pena de um crime depois das três fases. */
export interface Dosagem { tipo: string; artigo: string; vezes: number; base: number; provisoria: number; definitiva: number; total: number; passos: Passo[] }

const meses = (anos: number) => Math.round(anos * 12);

/**
 * Calcula a pena de um crime em três fases (art. 68 do Código Penal).
 * `total` já multiplica pelas vítimas quando o crime é contado por vítima (concurso material).
 */
export function dosar(tipo: string, c: Circunstancias = {}): Dosagem {
  const T = CRIMES[tipo]; if (!T) throw new Error(`crime desconhecido: ${tipo}`);
  const min = meses(T.min_anos), max = meses(T.max_anos), faixa = max - min; const passos: Passo[] = [];
  // 1ª fase — circunstâncias judiciais (art. 59)
  let pena = min; passos.push({ fase: 1, t: `Pena mínima da lei (${T.min_anos} a ${T.max_anos} anos)`, meses: min });
  const judiciais: [boolean | undefined, string][] = [
    [c.antecedentes, 'maus antecedentes'], [c.execucao, 'culpabilidade: execução'], [c.covardia, 'circunstâncias: pegou a vítima sem chance'],
    [c.consequencias, 'consequências graves'], [c.arma && !T.aumento_arma, 'arma de fogo'],
  ];
  for (const [v, t] of judiciais) if (v) { const d = Math.round(faixa * D.fracao_judicial); pena += d; passos.push({ fase: 1, t: `+ ${t}`, meses: d }); }
  const base = Math.min(max, pena);
  // 2ª fase — agravantes e atenuantes (art. 61 a 66), presas entre o mínimo e o máximo
  let prov = base;
  if (c.reincidente) { const d = Math.round(prov * D.agravante); prov += d; passos.push({ fase: 2, t: '+ 1/6 reincidência (art. 61, I)', meses: d }); }
  if (c.comando && T.agrava_comando) { const d = Math.round(prov * D.agravante); prov += d; passos.push({ fase: 2, t: '+ 1/6 exerce o comando (Lei 12.850, art. 2º, §3º)', meses: d }); }
  if (c.menor21) { const d = Math.round(prov * D.atenuante); prov -= d; passos.push({ fase: 2, t: '− 1/6 menor de 21 anos (art. 65, I)', meses: -d }); }
  if (c.confessou) { const d = Math.round(prov * D.atenuante); prov -= d; passos.push({ fase: 2, t: '− 1/6 confissão espontânea (art. 65, III, d)', meses: -d }); }
  if (prov < min) { passos.push({ fase: 2, t: 'não desce abaixo do mínimo (Súmula 231 do STJ)', meses: min - prov }); prov = min; }
  if (prov > max) { passos.push({ fase: 2, t: 'não passa do máximo nesta fase', meses: max - prov }); prov = max; }
  // 3ª fase — causas de aumento e de diminuição
  let def = prov;
  if (c.arma && T.aumento_arma) { const d = Math.round(def * T.aumento_arma); def += d; passos.push({ fase: 3, t: `+ ${fracao(T.aumento_arma)} emprego de arma de fogo`, meses: d }); }
  if (T.aumento) { const d = Math.round(def * T.aumento); def += d; passos.push({ fase: 3, t: `+ ${fracao(T.aumento)} ${T.aumento_t || 'causa de aumento'}`, meses: d }); }
  if (c.privilegiado && T.privilegio) { const d = Math.round(def * T.privilegio); def -= d; passos.push({ fase: 3, t: `− ${fracao(T.privilegio)} tráfico privilegiado (art. 33, §4º)`, meses: -d }); }
  def = Math.max(1, def);
  const vezes = T.por_vitima ? Math.max(1, c.vezes ?? 1) : 1;
  return { tipo, artigo: T.artigo, vezes, base, provisoria: prov, definitiva: def, total: def * vezes, passos };
}

function fracao(f: number): string {
  const conhecidas: [number, string][] = [[0.1667, '1/6'], [0.25, '1/4'], [0.333, '1/3'], [0.5, 'metade'], [0.667, '2/3']];
  return (conhecidas.find(([v]) => Math.abs(v - f) < 0.01) || [0, `${Math.round(f * 100)}%`])[1];
}

/** Regime inicial pelo total da pena (art. 33, §2º). */
export function regimeInicial(totalMeses: number, reincidente = false): 'fechado' | 'semiaberto' | 'aberto' {
  if (totalMeses > RG.fechado_acima_meses) return 'fechado';
  if (totalMeses > RG.semiaberto_acima_meses) return reincidente ? 'fechado' : 'semiaberto';
  return reincidente ? 'semiaberto' : 'aberto';
}

/** Fração pra progredir de regime (art. 112 da LEP): a pior condenação manda. */
export function fracaoProgressao(tipos: string[], reincidente = false, comando = false): number {
  let f = reincidente ? PR.reincidente_sem_violencia : PR.primario_sem_violencia;
  for (const t of tipos) {
    const T = CRIMES[t]; if (!T) continue; let g: number;
    if (T.hediondo && T.morte) g = reincidente ? PR.reincidente_hediondo_morte : PR.primario_hediondo_morte;
    else if (T.hediondo) g = reincidente ? PR.reincidente_hediondo : comando ? PR.comando_orcrim_hediondo : PR.primario_hediondo;
    else if (T.violento) g = reincidente ? PR.reincidente_com_violencia : PR.primario_com_violencia;
    else g = reincidente ? PR.reincidente_sem_violencia : PR.primario_sem_violencia;
    f = Math.max(f, g);
  }
  return f;
}

/** Fração pro livramento condicional (art. 83), ou null quando a lei não deixa. */
export function fracaoLivramento(tipos: string[], totalMeses: number, reincidente = false): number | null {
  if (totalMeses < LV.minimo_meses) return null;
  const Ts = tipos.map(t => CRIMES[t]).filter(Boolean);
  if (Ts.some(T => T.hediondo && T.morte)) return null;
  if (Ts.some(T => T.hediondo)) return LV.hediondo;
  return reincidente ? LV.reincidente : LV.primario;
}

/** Uma acusação levada a julgamento. */
export interface Acusacao { tipo: string; circ?: Circunstancias; rotulo?: string }

/** O resultado do julgamento de todas as acusações juntas. */
export interface Sentenca {
  itens: (Dosagem & { rotulo: string })[];
  /** soma das penas (concurso material, art. 69) */
  total: number;
  /** o que dá pra cumprir de fato (art. 75: máximo de 40 anos) */
  cumprir: number;
  regime: 'fechado' | 'semiaberto' | 'aberto';
  /** prisão trocada por prestação de serviços (art. 44) */
  alternativa: boolean;
  fracaoProgressao: number;
  /** meses de pena cumprida pra pedir progressão */
  mesesProgressao: number;
  livramento: number | null;
  mesesLivramento: number | null;
  hediondo: boolean;
}

/** Julga um conjunto de acusações: dosa cada uma, soma, escolhe regime e calcula as frações. */
export function sentenciar(acs: Acusacao[], reu: { reincidente?: boolean; comando?: boolean } = {}): Sentenca {
  const itens = acs.map(a => ({ ...dosar(a.tipo, { ...a.circ, reincidente: reu.reincidente || a.circ?.reincidente }), rotulo: a.rotulo || CRIMES[a.tipo].n }));
  const total = itens.reduce((s, i) => s + i.total, 0); const cumprir = Math.min(total, D.limite_cumprimento_meses);
  const tipos = itens.map(i => i.tipo); const reinc = !!reu.reincidente;
  const violento = tipos.some(t => CRIMES[t].violento);
  const alternativa = total <= DADOS.substituicao.ate_meses && !violento && !reinc && total > 0;
  const regime = regimeInicial(total, reinc);
  const fp = fracaoProgressao(tipos, reinc, reu.comando); const fl = fracaoLivramento(tipos, total, reinc);
  return {
    itens, total, cumprir, regime, alternativa, fracaoProgressao: fp, mesesProgressao: Math.ceil(cumprir * fp),
    livramento: fl, mesesLivramento: fl == null ? null : Math.ceil(cumprir * fl), hediondo: tipos.some(t => CRIMES[t].hediondo),
  };
}

/** Escreve meses como "3 anos e 4 meses". */
export function anosEMeses(m: number): string {
  m = Math.max(0, Math.round(m)); const a = Math.floor(m / 12), r = m % 12;
  const A = a ? `${a} ano${a > 1 ? 's' : ''}` : '', M = r ? `${r} ${r > 1 ? 'meses' : 'mês'}` : '';
  return A && M ? `${A} e ${M}` : A || M || '0 mês';
}

/** Número de processo no padrão do CNJ, com os dígitos verificadores certos (módulo 97). */
export function numeroProcesso(sequencial: number, ano: number): string {
  const P = DADOS.processo; const n = String(Math.abs(Math.floor(sequencial)) % 1e7).padStart(7, '0');
  const orgao = String(P.orgao).padStart(4, '0'), tr = String(P.tr).padStart(2, '0');
  const dd = 98 - Number(BigInt(`${n}${ano}${P.j}${tr}${orgao}00`) % 97n);
  return `${n}-${String(dd).padStart(2, '0')}.${ano}.${P.j}.${tr}.${orgao}`;
}

/** Confere os dígitos de um número CNJ (pra teste). */
export function processoValido(num: string): boolean {
  const m = num.match(/^(\d{7})-(\d{2})\.(\d{4})\.(\d)\.(\d{2})\.(\d{4})$/); if (!m) return false;
  return BigInt(`${m[1]}${m[3]}${m[4]}${m[5]}${m[6]}${m[2]}`) % 97n === 1n;
}
export const GATILHOS = DADOS.gatilhos as { acoes: { fn: string; acao?: string; crime: string; ev?: number; tw?: number; so_arma_de_fogo?: boolean; nota?: string }[]; mensais: { se: string; crime: string; inc: number; nota: string }[]; eventos: { titulo: string; opcao: string; crime: string; ev?: number; nota?: string }[]; combates: { titulo: string; crime: string; ev?: number; nota?: string }[] };
