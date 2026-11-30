/**
 * Guerra por território: cada bairro é dividido em quarteirões, e quem tem mais quarteirões manda no
 * bairro. O jogador escolhe a abordagem (na moral, de frente, emboscada, madrugada, bonde de carro),
 * escala o bonde e luta quarteirão por quarteirão; as facções rivais contra-atacam.
 * Regras em data/guerra_territorio.json. Puro: sem estado global, sorteio injetado.
 */
import DADOS from '../../data/guerra_territorio.json';

/** Um quarteirão. `dono` é o id da facção, 'EU' (o bonde do jogador) ou null (ninguém manda). */
export interface Quarteirao { id: string; n: string; dono: string | null; def: number; fort: number }
/** Uma abordagem de ataque. */
export interface Abordagem {
  id: string; n: string; e: string; d: string; luta: boolean; custo_base?: number; custo_por_def?: number;
  chance_base?: number; chance_rep?: number; chance_rel?: number; inimigos?: number; acc?: number; detectar?: number;
  detectado_inimigos?: number; policia?: number; oleo: number; rep: number; saque?: number; precisa_carro?: boolean; dano_def?: number; risco_baixa?: number;
}
export const REGRAS = DADOS;
export const ABORDAGENS = DADOS.abordagens as Abordagem[];
export const FORTS = DADOS.fortificacao;
type Rnd = () => number;
const DF = DADOS.defesa;

/** Defesa inicial de um quarteirão: perigo do bairro e força da facção. */
export function defesaInicial(perigo: number, poder: number, dono: string | null): number {
  if (!dono) return DF.neutro;
  return Math.max(1, Math.min(DF.max, Math.round(DF.base + perigo * DF.por_perigo + poder * DF.por_poder)));
}

/** Monta os quarteirões de um bairro, todos do dono atual do bairro. */
export function criarQuarteiroes(bairro: number, perigo: number, dono: string | null, poder: number, rnd: Rnd = Math.random): Quarteirao[] {
  const n = DADOS.quarteiroes_por_perigo[Math.max(0, Math.min(5, perigo))];
  const nomes = [...DADOS.nomes]; const out: Quarteirao[] = [];
  for (let k = 0; k < n; k++) {
    const j = Math.floor(rnd() * nomes.length); const nome = nomes.splice(j, 1)[0];
    out.push({ id: `${bairro}-${k}`, n: nome, dono, def: defesaInicial(perigo, poder, dono), fort: dono && rnd() < 0.3 ? 1 : 0 });
  }
  return out;
}

/** Quem manda no bairro: quem tem mais quarteirões. Empate fica com quem já mandava. */
export function donoDoBairro(qs: Quarteirao[], atual: string | null): string | null {
  const c = new Map<string | null, number>(); qs.forEach(q => c.set(q.dono, (c.get(q.dono) || 0) + 1));
  let melhor = atual, max = c.get(atual) ?? -1;
  for (const [d, n] of c) if (n > max) { melhor = d; max = n; }
  return melhor;
}

/** Quantos inimigos o ataque encontra e quanto eles miram melhor ou pior. */
export function inimigosDoAtaque(q: Quarteirao, ab: Abordagem, rnd: Rnd = Math.random): { n: number; acc: number; detectado: boolean; policia: boolean } {
  const F = FORTS[q.fort] || FORTS[0];
  const detectado = !!ab.detectar && rnd() < ab.detectar;
  const mult = detectado ? (ab.detectado_inimigos ?? 1) : (ab.inimigos ?? 1);
  const n = Math.max(1, Math.round(q.def * mult) + (F.extra || 0));
  return { n, acc: (detectado ? 0 : (ab.acc || 0)) + (F.acc || 0), detectado, policia: !!ab.policia && rnd() < ab.policia };
}

/** Quanto custa a abordagem (antes da inflação). */
export function custoDaAbordagem(q: Quarteirao, ab: Abordagem): number {
  return (ab.custo_base || 0) + (ab.custo_por_def || 0) * q.def;
}

/** Chance de levar o quarteirão na conversa. */
export function chanceNaMoral(q: Quarteirao, ab: Abordagem, respeito: number, relacao: number): number {
  const c = (ab.chance_base || 0) + respeito * (ab.chance_rep || 0) + relacao * (ab.chance_rel || 0) - q.def * 0.03 - q.fort * 0.05;
  return Math.max(0.05, Math.min(0.9, c));
}

/** Vagas no bonde pra uma ação. */
export function vagasDoBonde(temQG: boolean): number {
  const B = DADOS.bonde; return Math.min(B.max, B.vagas_base + (temQG ? B.vagas_qg : 0));
}

/** Pode ir pra ação: soldado/gerente com vida acima do mínimo. */
export function podeIr(m: { role?: string; hp?: number; loc?: string }): boolean {
  return m.role !== 'aviao' && (m.hp ?? 100) >= DADOS.bonde.ferido_hp && m.loc !== 'preso';
}

/** Toma o quarteirão: muda o dono, a defesa vira a do novo dono (o bonde que ficou) e a fortificação cai uma. */
export function tomar(q: Quarteirao, novoDono: string, guarda: number): void {
  q.dono = novoDono; q.def = Math.max(1, Math.min(DF.max, guarda)); q.fort = Math.max(0, q.fort - 1);
}

/** Renda do mês dos quarteirões de um dono, num bairro com esse perigo. */
export function rendaDoMes(qs: Quarteirao[], dono: string, perigo: number): number {
  const R = DADOS.renda; return qs.filter(q => q.dono === dono).length * (R.base + R.por_perigo * perigo);
}

/** Recupera a defesa de quem não é o jogador (as facções repõem soldado todo mês). */
export function recuperar(qs: Quarteirao[], perigo: number, poderDe: (g: string) => number): void {
  for (const q of qs) if (q.dono && q.dono !== 'EU') { const alvo = defesaInicial(perigo, poderDe(q.dono), q.dono); if (q.def < alvo) q.def = Math.min(alvo, q.def + DF.recupera_mes); }
}

/** Sorteia se uma facção rival ataca um quarteirão do dono neste mês. */
export function sortearContraAtaque(qs: Quarteirao[], dono: string, rnd: Rnd = Math.random): Quarteirao | null {
  const meus = qs.filter(q => q.dono === dono); if (!meus.length) return null;
  const C = DADOS.contra_ataque; const ch = Math.min(C.max, C.chance_base + meus.length * C.por_quarteirao);
  if (rnd() >= ch) return null;
  return meus[Math.floor(rnd() * meus.length)];
}

/** Ataque que o jogador não acompanhou: a guarda segura ou não (força do ataque vs. defesa + fortificação). */
export function defesaAutomatica(q: Quarteirao, atacantes: number, rnd: Rnd = Math.random): boolean {
  const forca = q.def + q.fort * 0.7; return rnd() < forca / (forca + atacantes);
}
