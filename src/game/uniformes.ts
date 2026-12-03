/**
 * Uniformes de trabalho (lote 04E): qual uniforme cada profissão usa e quando (turnos do dia). No expediente
 * a pessoa veste o uniforme; fora dele, a roupa pessoal — o uniforme nunca substitui o guarda-roupa. Mudou de
 * profissão, muda o uniforme. O da cadeia não passa por aqui (vale sempre que a pessoa está presa).
 * Dados em data/uniformes.json.
 */
import D from '../../data/uniformes.json';

export interface Uniforme { nome: string; pecas: string[]; carreiras: string[]; profissoes: string[]; turnos: string[]; acc?: string }
export const UNIFORMES = (D as unknown as { uniformes: Record<string, Uniforme> }).uniformes;

/** O uniforme de uma carreira do jogador (chave de emprego), ou null. */
export const uniformeDaCarreira = (k?: string | null): string | null => (k ? Object.keys(UNIFORMES).find(u => UNIFORMES[u].carreiras.includes(k)) ?? null : null);
/** O uniforme de uma profissão escrita (NPCs), ou null. */
export function uniformeDaProfissao(prof?: string | null): string | null {
  const t = String(prof ?? '').toLowerCase(); if (!t) return null;
  return Object.keys(UNIFORMES).find(u => UNIFORMES[u].profissoes.some(p => t.includes(p))) ?? null;
}
/** O uniforme que a marca do visual antigo indicava (doc, cop, chef), ou null. */
export const uniformeDaMarca = (acc: string[] = []): string | null => Object.keys(UNIFORMES).find(u => UNIFORMES[u].acc && acc.includes(UNIFORMES[u].acc!)) ?? null;
/** Tá no expediente nesse período do dia? */
export const noTurno = (u: string | null, periodo: string): boolean => !!u && !!UNIFORMES[u] && UNIFORMES[u].turnos.includes(periodo);
/** O que o motor recebe: as peças do uniforme (no turno) ou folga (tira o uniforme que o visual antigo punha). */
export function trabalhoDe(f: { uni?: string; acc?: string[] }, periodo: string): { pecas: string[] | null; folga: boolean; tirar?: string[] } {
  const u = f.uni ?? uniformeDaMarca(f.acc ?? []);
  if (!u) return { pecas: null, folga: false };
  // na folga, `tirar` lista as peças do uniforme que o visual antigo ainda punha (capacete de obra, touca)
  return noTurno(u, periodo) ? { pecas: UNIFORMES[u].pecas, folga: false } : { pecas: null, folga: true, tirar: UNIFORMES[u].pecas };
}
