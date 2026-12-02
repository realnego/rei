/**
 * Estilo pessoal de vestir dos NPCs: básico, esportivo, streetwear, casual, social, praiano, alternativo,
 * discreto ou elegante. Vem da personalidade, idade, profissão e renda, por sorteio ponderado e fixo por
 * pessoa (ninguém é obrigado a um estilo por ser de uma classe ou profissão). Pode mudar a cada década de
 * vida, ou continuar o mesmo. O jogo grava o resultado em face.est; o motor de personagens prefere as
 * peças desse estilo. Dados em data/estilos_npc.json.
 */
import D from '../../data/estilos_npc.json';

export type Estilo = 'basico' | 'esportivo' | 'streetwear' | 'casual' | 'social' | 'praiano' | 'alternativo' | 'discreto' | 'elegante';
interface Regra { nome: string; base: number; big5?: Record<string, number>; idade: [number, number]; prof?: string[]; renda?: number }
const R = D as unknown as { estilos: Record<Estilo, Regra>; mudar_por_decada: number; peso_profissao: number; renda_ref: number };
export const ESTILOS = Object.keys(R.estilos) as Estilo[];
export const nomeEstilo = (e: string) => R.estilos[e as Estilo]?.nome ?? e;

/** O que o estilo leva em conta. Big Five 0–100 (faltando, conta 50); renda mensal em R$. */
export interface QuemVeste { semente: string; idade: number; big5?: Partial<Record<'O' | 'C' | 'E' | 'A' | 'N', number>>; prof?: string; renda?: number }

const h = (t: string) => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };

/** Peso de cada estilo pra essa pessoa (todos positivos: nenhum é impossível). */
export function pesosEstilo(q: QuemVeste): Record<Estilo, number> {
  const out = {} as Record<Estilo, number>, prof = (q.prof ?? '').toLowerCase(), rr = Math.log2(Math.max(250, q.renda ?? R.renda_ref / 2) / R.renda_ref);
  for (const e of ESTILOS) {
    const r = R.estilos[e]; let p = r.base;
    for (const [k, w] of Object.entries(r.big5 ?? {})) p += w * ((q.big5?.[k as 'O'] ?? 50) - 50);
    if (q.idade < r.idade[0] || q.idade > r.idade[1]) p *= 0.25;
    if (prof && r.prof?.some(t => prof.includes(t))) p += R.peso_profissao;
    if (r.renda) p += r.renda * rr;
    out[e] = Math.max(0.15, p);
  }
  return out;
}
/** O estilo da pessoa na década de vida dela (fixo pra mesma semente e década). */
export function estiloDe(q: QuemVeste): Estilo {
  const P = pesosEstilo(q), tot = ESTILOS.reduce((a, e) => a + P[e], 0); let x = h(q.semente + '|est|' + Math.floor(q.idade / 10)) * tot;
  for (const e of ESTILOS) { x -= P[e]; if (x < 0) return e; }
  return ESTILOS[ESTILOS.length - 1];
}
/**
 * Atualiza o estilo quando a pessoa muda de década: na maioria das vezes continua o mesmo; às vezes
 * muda pro estilo da fase nova. Sem estilo ainda, ganha um.
 */
export function estiloAtualizado(atual: string | undefined, q: QuemVeste): Estilo {
  if (!atual || !ESTILOS.includes(atual as Estilo)) return estiloDe(q);
  return h(q.semente + '|muda|' + Math.floor(q.idade / 10)) < R.mudar_por_decada ? estiloDe(q) : atual as Estilo;
}
