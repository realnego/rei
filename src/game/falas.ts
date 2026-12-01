/**
 * Falas da Rua 2.0: integrantes falam pelo grupo, pela relação e pela idade; chefes pelo perfil;
 * moradores pelo ofício (arquétipo) e pelo que acham de ti. Dados em data/falas_rua.json e
 * data/bairros_mundo.json. Puro: sorteio injetado.
 */
import F from '../../data/falas_rua.json';
import BM from '../../data/bairros_mundo.json';
import type { Membro } from './integrantes';
import type { Morador } from './bairros2';

type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
export const FALAS = F;

/** O que um integrante diz quando tu chega (grupo, relação ou idade). */
export function falaMembro(n: Membro, rnd: Rnd = Math.random): string {
  const r = rnd(); const rel = n.rel ?? 50;
  if (r < 0.4 && n.grupo && (F.grupo as Record<string, string[]>)[n.grupo]) return pick((F.grupo as Record<string, string[]>)[n.grupo], rnd);
  if (r < 0.75) return pick(rel >= 65 ? F.relacao.alta : rel >= 35 ? F.relacao.media : F.relacao.baixa, rnd);
  return pick(n.age >= 40 ? F.idade.velho : n.age <= 25 ? F.idade.jovem : F.relacao.media, rnd);
}
/** O que o chefe diz, pelo perfil dele. */
export const falaLider = (perfil: string, rnd: Rnd = Math.random) => pick((F.lider as Record<string, string[]>)[perfil] || F.lider.conciliador, rnd);
/** O que um morador diz (ofício + opinião sobre ti). */
export function falaMorador(m: Morador, rnd: Rnd = Math.random): string {
  const A = BM.arquetipos.find(a => a.id === m.arq);
  if (A && rnd() < 0.55) return pick(A.falas, rnd);
  return pick(m.opiniao >= 50 ? F.morador.gosta : F.morador.nao_gosta, rnd);
}
/** O que dizem pra quem acabou de sair da cadeia. */
export const falaEgresso = (rnd: Rnd = Math.random) => pick(F.egresso, rnd);
/** Quantas falas existem (pro teste de conteúdo). */
export function totalFalas(): number {
  const n = (o: unknown): number => Array.isArray(o) ? o.length : o && typeof o === 'object' ? Object.values(o).reduce((a: number, v) => a + n(v), 0) : 0;
  return n({ g: F.grupo, r: F.relacao, i: F.idade, l: F.lider, m: F.morador, e: F.egresso }) + BM.arquetipos.reduce((a, x) => a + x.falas.length, 0);
}
