// Vida nos bairros: reputação por bairro, atividades, moradores fixos, eventos de cada lugar e o Zeca.
// Regras puras (sem tela); os números e textos estão em data/bairros_vida.json.
import D from '../../data/bairros_vida.json';

/** Um efeito no jogador: o que muda quando ele escolhe algo. Grana em reais de jan/2026 (+ ganha, - paga). */
export interface Efeito { feliz?: number; saude?: number; rep?: number; grana?: number }
export interface Escolha extends Efeito {
  t: string; resultado?: string; conhecer?: number; jogo?: boolean; peixe?: boolean;
  risco?: Efeito & { chance: number; texto: string };
  aposta?: Efeito & { chance: number; texto: string; senao: string };
}
export interface Evento { id: string; bairro: string; titulo: string; texto: string; peso: number; meses?: number[]; meses_fortes?: number[]; escolhas: Escolha[] }
export interface Atividade { id: string; tipo: string; nome: string; preco: number; texto: string; vitoria?: string; derrota?: string }
export interface Morador {
  nome: string; papel: string; bairro: string; emoji: string; rosto: Record<string, unknown>; jeito: string;
  saudacao: string[]; historia: string[]; papo: string[];
  servico: Efeito & { t: string; preco?: number; texto?: string; especial?: string };
  ajuda: Efeito & { t: string; texto: string };
}
export interface Nivel { min: number; nome: string; desconto: number; convite_festa?: boolean; indicacao_emprego?: boolean; apresenta_gente?: boolean }

/** O que o save guarda da vida nos bairros. Os bairros são pelo nome. */
export interface EstadoBairros {
  rep: Record<string, number>;
  /** Último mês em que esteve em cada bairro. */
  visto: Record<string, number>;
  /** Atividades feitas no mês: { mes, n }. */
  ativ: { mes: number; n: number };
  /** Último mês em que conversou (conta reputação) e ajudou cada morador. */
  conv: Record<string, number>;
  ajuda: Record<string, number>;
  /** Quantas partes da história de cada morador já ouviu. */
  hist: Record<string, number>;
  /** Último mês em que cada evento aconteceu. */
  ev: Record<string, number>;
  /** Missões do Zeca já feitas. */
  zeca: string[];
  /** Bairros que já deram indicação de emprego (uma por bairro). */
  indicou: string[];
}

export const REGRAS = D.reputacao;
export const TIPOS = D.tipos as Record<string, Efeito & { emoji: string; chance_vitoria?: number; feliz_vitoria?: number; feliz_derrota?: number; chance_peixe?: number; ganho_peixe?: number[]; chance_lesao?: number; saude_lesao?: number }>;
export const MORADORES = D.moradores as unknown as Record<string, Morador>;
export const EVENTOS = D.eventos as unknown as Evento[];
export const ZECA = D.zeca as unknown as { bairro: string; nome: string; rosto: Record<string, unknown>; chance_mes: number; jeito: string; missoes: (Omit<Evento, 'bairro' | 'peso'>)[] };
export const CONVITES = D.convites;
export const INDICACOES = D.indicacoes as Record<string, string[]>;
const NIVEIS = REGRAS.niveis as Nivel[];

export function estadoNovo(): EstadoBairros {
  return { rep: {}, visto: {}, ativ: { mes: -1, n: 0 }, conv: {}, ajuda: {}, hist: {}, ev: {}, zeca: [], indicou: [] };
}

/** Completa um estado salvo numa versão antiga (campos que faltam). */
export function completar(e: Partial<EstadoBairros> | undefined): EstadoBairros {
  return { ...estadoNovo(), ...(e ?? {}) };
}

export const repDe = (e: EstadoBairros, bairro: string): number => e.rep[bairro] ?? 0;

/** O nível de convivência para essa reputação (0–100). */
export function nivelDe(rep: number): Nivel & { indice: number; proximo?: number } {
  let i = 0;
  NIVEIS.forEach((n, k) => { if (rep >= n.min) i = k; });
  return { ...NIVEIS[i], indice: i, proximo: NIVEIS[i + 1]?.min };
}

/** Soma (ou tira) reputação num bairro, entre 0 e 100. Devolve o estado novo. */
export function ganharRep(e: EstadoBairros, bairro: string, n: number): EstadoBairros {
  const v = Math.max(0, Math.min(100, repDe(e, bairro) + n));
  return { ...e, rep: { ...e.rep, [bairro]: Math.round(v * 10) / 10 } };
}

/** O preço com o desconto de quem é de casa. */
export const comDesconto = (preco: number, rep: number): number => Math.round(preco * (1 - nivelDe(rep).desconto));

/** As atividades do bairro (as próprias dele, ou as gerais quando ele não tem). */
export function atividadesDe(bairro: string): Atividade[] {
  const b = (D.bairros as Record<string, { atividades: Atividade[] }>)[bairro];
  return b ? b.atividades : (D.atividades_gerais as Atividade[]);
}

export const moradoresDe = (bairro: string): [string, Morador][] => Object.entries(MORADORES).filter(([, m]) => m.bairro === bairro);

/** Quantas atividades ainda dá pra fazer neste mês. */
export const atividadesRestantes = (e: EstadoBairros, mes: number): number =>
  Math.max(0, REGRAS.atividades_por_mes - (e.ativ.mes === mes ? e.ativ.n : 0));

export function contarAtividade(e: EstadoBairros, mes: number): EstadoBairros {
  return { ...e, ativ: { mes, n: (e.ativ.mes === mes ? e.ativ.n : 0) + 1 } };
}

/** Conversar rende reputação só na primeira vez no mês com cada morador. */
export const conversaRende = (e: EstadoBairros, id: string, mes: number): boolean => e.conv[id] !== mes;
export const ajudaDisponivel = (e: EstadoBairros, id: string, mes: number): boolean => e.ajuda[id] !== mes;

/** A saudação do morador muda com o nível de convivência. */
export function saudacao(m: Morador, rep: number): string {
  return m.saudacao[Math.min(m.saudacao.length - 1, nivelDe(rep).indice)];
}

/**
 * Quantas partes da história o morador conta com essa reputação: a parte k sai a partir do nível
 * `historia_niveis[k]` (hoje: a primeira pra qualquer um, a segunda pra Chegado, a terceira pra Considerado).
 */
export function historiaLiberada(m: Morador, rep: number): number {
  const i = nivelDe(rep).indice;
  return Math.min(m.historia.length, (REGRAS.historia_niveis as number[]).filter(n => i >= n).length);
}

/**
 * Quem ficou muito tempo longe é esquecido aos poucos: passados `meses_longe_para_esquecer` sem
 * aparecer, perde `esquece_por_mes` por mês, nunca abaixo do piso.
 */
export function esquecer(e: EstadoBairros, mes: number): EstadoBairros {
  const rep = { ...e.rep };
  for (const b in rep) {
    const longe = mes - (e.visto[b] ?? mes);
    if (longe >= REGRAS.meses_longe_para_esquecer && rep[b] > REGRAS.piso_esquecer)
      rep[b] = Math.max(REGRAS.piso_esquecer, rep[b] - REGRAS.esquece_por_mes);
  }
  return { ...e, rep };
}

export const marcarVisita = (e: EstadoBairros, bairro: string, mes: number): EstadoBairros => ({ ...e, visto: { ...e.visto, [bairro]: mes } });

/**
 * O evento do bairro neste mês, ou null. Só os eventos do bairro, no mês certo (`meses`), que não
 * aconteceram nos últimos `meses_entre_repetir_evento`; o peso multiplica nos `meses_fortes`.
 * `rnd` é a sorte do jogo (0 a 1), passada de fora pra o teste repetir.
 */
export function eventoDoMes(e: EstadoBairros, bairro: string, mes: number, rnd: () => number): Evento | null {
  if (rnd() >= REGRAS.chance_evento_mes) return null;
  const m12 = ((mes % 12) + 12) % 12;
  const ok = EVENTOS.filter(v => v.bairro === bairro && (!v.meses || v.meses.includes(m12)) && !(e.ev[v.id] != null && mes - e.ev[v.id] < REGRAS.meses_entre_repetir_evento));
  if (!ok.length) return null;
  const pesos = ok.map(v => v.peso * (v.meses_fortes?.includes(m12) ? REGRAS.peso_mes_forte : 1));
  let r = rnd() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ok.length; i++) { r -= pesos[i]; if (r < 0) return ok[i]; }
  return ok[ok.length - 1];
}

/** O Zeca aparece de vez em quando em Nova Descoberta, com uma missão que tu ainda não fez. */
export function zecaAparece(e: EstadoBairros, bairro: string, rnd: () => number): (typeof ZECA.missoes)[number] | null {
  if (bairro !== ZECA.bairro || rnd() >= ZECA.chance_mes) return null;
  const falta = ZECA.missoes.filter(m => !e.zeca.includes(m.id));
  return falta.length ? falta[Math.floor(rnd() * falta.length)] : null;
}

/** O resultado de uma escolha com risco ou aposta, já sorteado: o efeito final e o texto. */
export function resolverEscolha(c: Escolha, rnd: () => number): { efeito: Efeito; texto: string } {
  const base: Efeito = { feliz: c.feliz, saude: c.saude, rep: c.rep, grana: c.grana };
  const somar = (a: Efeito, b: Efeito): Efeito => ({
    feliz: (a.feliz ?? 0) + (b.feliz ?? 0), saude: (a.saude ?? 0) + (b.saude ?? 0),
    rep: (a.rep ?? 0) + (b.rep ?? 0), grana: (a.grana ?? 0) + (b.grana ?? 0),
  });
  if (c.risco && rnd() < c.risco.chance) return { efeito: somar(base, c.risco), texto: c.risco.texto };
  if (c.aposta) return rnd() < c.aposta.chance ? { efeito: somar(base, c.aposta), texto: c.aposta.texto } : { efeito: base, texto: c.aposta.senao };
  return { efeito: base, texto: c.resultado ?? '' };
}

/** O resultado de uma atividade, já sorteado (jogo ganho ou perdido, peixe, lesão na pelada). */
export function resolverAtividade(a: Atividade, rnd: () => number): { efeito: Efeito; texto: string } {
  const t = TIPOS[a.tipo];
  const ef: Efeito = { feliz: t.feliz ?? 0, saude: t.saude ?? 0, rep: t.rep ?? 0, grana: 0 };
  let texto = a.texto;
  if (a.tipo === 'jogo') {
    const venceu = rnd() < (t.chance_vitoria ?? 0.5);
    ef.feliz = venceu ? t.feliz_vitoria : t.feliz_derrota;
    texto += ' ' + ((venceu ? a.vitoria : a.derrota) ?? '');
  }
  if (a.tipo === 'pescar' && rnd() < (t.chance_peixe ?? 0)) {
    const [lo, hi] = t.ganho_peixe ?? [0, 0];
    ef.grana = Math.round(lo + rnd() * (hi - lo));
    texto += ` Pegou peixe e vendeu por R$ ${ef.grana}.`;
  }
  if (a.tipo === 'bola' && rnd() < (t.chance_lesao ?? 0)) {
    ef.saude = (ef.saude ?? 0) + (t.saude_lesao ?? 0);
    texto += ' Levou uma pancada no tornozelo e saiu mancando.';
  }
  return { efeito: ef, texto: texto.trim() };
}
