// O mercado de armas: quem vende cada arma (nível), o que libera cada contato e o estoque do mês.
// Regras puras, testadas no Node. Dados em data/armas_mercado.json. As armas são achadas pelo
// nome (a ordem da tabela WEAP do jogo é gravada no save e não pode mudar).
import M from '../../data/armas_mercado.json';

export interface Nivel {
  nivel: number; nome: string; icone: string; texto: string; respeito: number;
  /** Quantas armas desse contato aparecem por mês (null = tudo, sempre). */
  estoque: number | null;
  contato?: string; relacao?: number;
  /** Cargo mínimo na facção (índice da hierarquia) ou nível mínimo do bonde próprio. */
  faccao_cargo?: number; bonde_nivel?: number;
}

/** O que se sabe do jogador para liberar os contatos. */
export interface Situacao {
  respeito: number;
  contatos: Record<string, { conhecido: boolean; relacao: number }>;
  /** Cargo na facção (null = não é de facção). */
  cargo: number | null;
  /** Nível do bonde próprio (0 = não tem). */
  bonde: number;
}

export const NIVEIS = M.niveis as Nivel[];
export const ARMAS = M.armas as Record<string, { nivel: number; preco: number }>;
export const COLETES = M.coletes as Record<string, { nivel: number; preco: number }>;
export const GRANADA = M.granada;
export const REGRAS = { oleo: M.oleo_por_nivel, investigacao: M.investigacao_por_nivel };

/** O nível de uma arma pelo nome. Arma que não está no catálogo é tratada como fuzil (o mais difícil). */
export const nivelDaArma = (nome: string): number => ARMAS[nome]?.nivel ?? 5;

/** Se o contato de um nível está liberado e, se não estiver, o que falta (em palavras). */
export function liberado(n: Nivel, s: Situacao): { ok: boolean; falta: string[] } {
  const falta: string[] = [];
  if (s.respeito < n.respeito) falta.push(`respeito ${n.respeito}+`);
  if (n.contato) {
    const c = s.contatos[n.contato];
    if (!c?.conhecido) falta.push(`conhecer o ${n.nome}`);
    else if (c.relacao < (n.relacao ?? 0)) falta.push(`relação ${n.relacao}+ com o ${n.nome}`);
  }
  if (n.faccao_cargo != null) {
    const porFaccao = s.cargo != null && s.cargo >= n.faccao_cargo;
    const porBonde = n.bonde_nivel != null && s.bonde >= n.bonde_nivel;
    if (!porFaccao && !porBonde) falta.push(n.bonde_nivel != null ? 'cargo alto na facção ou bonde próprio forte' : 'cargo alto na facção');
  }
  return { ok: falta.length === 0, falta };
}

/** Um número estável a partir de um texto (FNV-1a). */
function hash(t: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/**
 * O que o contato tem esse mês: `estoque` itens da lista, sorteados pelo mês (o mesmo mês dá
 * sempre o mesmo estoque; o mês seguinte troca). Sem limite de estoque, tem tudo.
 */
export function estoqueDoMes(n: Nivel, nomes: string[], mes: number): string[] {
  if (n.estoque == null || nomes.length <= n.estoque) return [...nomes];
  const ordem = [...nomes].sort((a, b) => hash(`${mes}|${n.nivel}|${a}`) - hash(`${mes}|${n.nivel}|${b}`));
  return ordem.slice(0, n.estoque);
}

/** As armas de cada nível, na ordem do catálogo. */
export function armasDoNivel(nivel: number): string[] {
  return Object.entries(ARMAS).filter(([, a]) => a.nivel === nivel).map(([n]) => n);
}
