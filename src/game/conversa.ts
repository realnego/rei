/**
 * Conversa offline: o jogador escolhe ASSUNTO e JEITO, a pessoa responde conforme personalidade,
 * humor, laço, ressentimento, o que ela sabe e o que viveu com o jogador. Repetir rende cada vez
 * menos (e pode irritar). Funciona sem IA; a IA, quando existir, só enfeita.
 * Dados em data/conversas.json. Puro: sorteio injetado.
 * Design: prompt "Gerações 2.0", partes 4, 23 e 24.
 */
import C from '../../data/conversas.json';
import { type Gente, type Pessoa, type Laco, laco, mexerLaco, lembrar, memoriasCom, rendimento, idade } from './gente';

type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const CONV = C;
export const ASSUNTOS = Object.keys(C.assuntos);
export const JEITOS = Object.keys(C.jeitos);

/** O que muda no laço e o que a pessoa diz. */
export interface Resposta { fala: string; tom: 'pos' | 'neu' | 'neg'; fx: Partial<Record<keyof Laco, number>>; humor: number; nota?: string; abre?: string }
/** O que o jogo informa: humor atual da pessoa (0-100), meses sem contato, se ela tá de luto, novidade recente, nome do jogador. */
export interface CtxConversa { mes: number; humor: number; nomeEu: string; recente?: string; luto?: boolean; sabeCrime?: boolean }

/** Quanto a pessoa curte o assunto (0 a 1). */
export function interesse(p: Pessoa, assunto: string, l: Laco): number {
  const A = (C.assuntos as Record<string, { gosta: string[] }>)[assunto]; if (!A) return 0.3; const q = p.psy; let v = 0.35;
  for (const g of A.gosta) {
    const [k, val] = g.split(':');
    if (val) { if ((k === 'valor' && q.valores.includes(val)) || (k === 'pref' && q.preferencias.includes(val)) || (k === 'hab' && q.habitos.includes(val)) || (k === 'apego' && q.apego === val)) v += 0.35; }
    else if (k === 'intim') v += l.intim / 250; else if (k in q.b) v += (q.b[k as keyof typeof q.b] - 50) / 200; else v += (((q as unknown as Record<string, number>)[k] ?? 50) - 50) / 200;
  }
  return cl(v, 0, 1);
}
/** Como a pessoa recebe o jeito de falar (−1 a 1). */
export function encaixe(p: Pessoa, jeito: string, l: Laco, ctx: CtxConversa): number {
  const J = (C.jeitos as Record<string, { risco?: string; precisa?: string; melhor_se?: string; gosta_amor?: string; acalma?: boolean }>)[jeito]; const q = p.psy; let v = 0.1;
  if (J.risco === 'luto' && (ctx.luto || ctx.humor < 35)) v -= 0.7;
  if (J.risco === 'orgulho') v += (50 - q.orgulho) / 100 + (q.maturidade - 50) / 150;
  if (J.precisa === 'conf') v += (l.conf - 45) / 80 + (q.empatia - 50) / 150;
  if (J.precisa === 'intim') v += (l.intim - 30) / 70;
  if (J.melhor_se === 'triste') v += ctx.humor < 45 ? 0.5 : -0.2;
  if (J.melhor_se === 'maduro') v += (q.maturidade - 40) / 100 + (idade(p, ctx.mes) > 40 ? 0.2 : 0);
  if (J.melhor_se === 'magoado') v += l.ress > 10 ? 0.4 : -0.3;
  if (J.gosta_amor && q.amor === J.gosta_amor) v += 0.35;
  if (jeito === 'brincar') v += (q.b.E - 50) / 120 + (['zoeiro', 'figurinha'].includes(q.humor) ? 0.25 : 0);
  if (jeito === 'discordar' && q.conflito === 'colabora') v += 0.3; if (jeito === 'discordar' && q.conflito === 'compete') v -= 0.3;
  if (J.acalma) v = l.ress > 30 ? 0.2 : 0;
  return cl(v, -1, 1);
}

/**
 * Uma conversa. `eu` é o protagonista. Rende menos quando repete o mesmo assunto+jeito com a mesma
 * pessoa; ressentimento alto puxa tudo pra baixo e não some com conversa boa (só com desculpa e tempo).
 */
export function conversar(G: Gente, eu: string, p: Pessoa, assunto: string, jeito: string, ctx: CtxConversa, rnd: Rnd = Math.random): Resposta {
  const l = laco(G, eu, p.id, ctx.mes); const A = (C.assuntos as Record<string, { falas: Record<string, string[]> }>)[assunto]; const J = (C.jeitos as Record<string, { fx: Record<string, number>; reacoes: Record<string, string[]>; conhecer?: boolean }>)[jeito];
  if (!A || !J) return { fala: '...', tom: 'neu', fx: {}, humor: 0 };
  const rep = rendimento(G, `conv:${p.id}:${assunto}:${jeito}`, ctx.mes) * (0.5 + 0.5 * rendimento(G, `conv:${p.id}`, ctx.mes));
  const sc = interesse(p, assunto, l) * 0.9 + encaixe(p, jeito, l, ctx) * 0.8 + (ctx.humor - 50) / 120 + (l.amiz - 40) / 200 - l.ress / 90 + (rnd() - 0.5) * 0.35 - (rep < 0.3 ? 0.4 : 0);
  const tom: Resposta['tom'] = sc > 0.45 ? 'pos' : sc > 0.05 ? 'neu' : 'neg';
  // sem lembrança em comum ou sem novidade: o assunto não rende
  const mem = memoriasCom(p, eu)[0]; let falas = A.falas[tom];
  if (assunto === 'memorias' && !mem) falas = ['A gente nem tem tanta história assim, né?'];
  if (assunto === 'recentes' && !ctx.recente && tom !== 'neg') falas = A.falas.neu.slice(1);
  if (assunto === 'trabalho' && !p.prof) falas = ['Tô sem trampo agora. Tô procurando.', 'Trabalho? Tô parad[o], nem me lembra.'];
  const time = C.times[parseInt(p.id.replace(/\D/g, '') || '0', 10) % C.times.length];
  const base = pick(falas, rnd).replace(/\{mem\}/g, mem ? mem.t : 'aquele tempo').replace(/\{prof\}/g, p.prof || 'agora').replace(/\{sonho\}/g, p.psy.sonhos[0] || 'ter paz').replace(/\{medo\}/g, p.psy.medos[0] || 'ficar só').replace(/\{time\}/g, time).replace(/\{recente\}/g, ctx.recente || '').replace(/\{eu\}/g, ctx.nomeEu).replace(/\{n\}/g, p.n);
  const reac = pick(J.reacoes[tom === 'neg' ? 'neg' : 'pos'], rnd).replace(/\{eu\}/g, ctx.nomeEu);
  const S = C.estilo as unknown as Record<string, string[]>; const pre = pick(S[p.psy.comunicacao] || [''], rnd); const a = idade(p, ctx.mes); const suf = a >= 55 && rnd() < 0.4 ? pick(S.velho, rnd) : a <= 25 && rnd() < 0.4 ? pick(S.jovem, rnd) : '';
  const g = (t: string) => t.replace(/\[o\]/g, p.g === 'f' ? 'a' : 'o');
  const fala = g(jeito === 'mudar' || tom === 'neg' ? `${pre}${reac}${suf}` : `${pre}${base}${suf} ${tom === 'pos' && rnd() < 0.5 ? reac : ''}`.trim());
  // efeito: o jeito dá a direção, o tom e a repetição a força; ressentimento só cai com desculpa
  const fx: Resposta['fx'] = {}; const k = tom === 'pos' ? 1 : tom === 'neu' ? 0.3 : -0.8;
  for (const [d, v] of Object.entries(J.fx)) { if (d === 'ress') { if (tom !== 'neg') fx.ress = v * rep; continue; } fx[d as keyof Laco] = v * k * rep; }
  if (tom === 'neg') fx.ress = (fx.ress || 0) + (jeito === 'mudar' ? 0 : 2);
  if (rep === 0) { fx.ress = (fx.ress || 0) + 1; }
  // teto: carinho não passa por cima de mágoa grande
  if ((fx.amiz || 0) > 0 && l.amiz + (fx.amiz || 0) > 100 - l.ress * 0.6) fx.amiz = Math.max(0, 100 - l.ress * 0.6 - l.amiz);
  mexerLaco(G, eu, p.id, fx, ctx.mes);
  let nota: string | undefined;
  if (J.conhecer && tom === 'pos') { const s = pick([['sonho', p.psy.sonhos[0]], ['medo', p.psy.medos[0]], ['crença', p.psy.crencas[0]], ['hábito', p.psy.habitos[0]]], rnd); nota = `Tu descobriu: ${s[0]} — ${g(s[1] || '')}.`; }
  if (tom === 'pos' && (assunto === 'problemas' || jeito === 'consolar' || jeito === 'desabafar') && rnd() < 0.5) lembrar(p, ctx.mes, `a conversa sobre ${(C.assuntos as Record<string, { n: string }>)[assunto].n.toLowerCase()} com ${ctx.nomeEu}`, 'positiva', 45, [eu]);
  if (tom === 'neg' && (jeito === 'discordar' || jeito === 'brincar') && rnd() < 0.4) lembrar(p, ctx.mes, `quando ${ctx.nomeEu} foi insensível`, 'negativa', -35, [eu]);
  return { fala, tom, fx, humor: tom === 'pos' ? 4 : tom === 'neg' ? -4 : 0, nota };
}
/** A primeira fala quando faz tempo que ninguém se vê (saudade, cobrança, frieza ou mágoa). */
export function chegada(G: Gente, eu: string, p: Pessoa, mes: number, nomeEu: string, rnd: Rnd = Math.random): string | null {
  const l = laco(G, eu, p.id, mes); const meses = mes - l.ult; if (meses < 6) return null; const H = C.chegada as unknown as Record<string, string[]>;
  const tipo = l.ress > 35 ? 'magoa' : p.psy.apego === 'ansioso' ? 'cobranca' : p.psy.apego === 'evitativo' ? 'frio' : 'alegria';
  return pick(H[tipo], rnd).replace(/\{eu\}/g, nomeEu).replace(/\[o\]/g, p.g === 'f' ? 'a' : 'o');
}

/**
 * Lembrança compartilhada (lote 05, parte 1): ao abrir a conversa, a pessoa puxa uma memória forte que tem com o
 * jogador. Uma por vez, com intervalo mínimo por pessoa, e sem repetir a última lembrada. Registra o uso em G.usos.
 */
export function lembranca(G: Gente, eu: string, p: Pessoa, mes: number, rnd: Rnd = Math.random): string | null {
  const L = C.lembranca; const k = `lembr:${p.id}`; const u = G.usos[k] ?? [];
  if (u.length && mes - u[0] < L.intervalo_meses) return null;
  const ult = u[1]; const ms = memoriasCom(p, eu).filter(x => Math.abs(x.int) >= L.min_int && x.cat !== 'cotidiana' && x.m !== ult);
  if (!ms.length) return null;
  const mem = ms[Math.floor(rnd() * Math.min(3, ms.length))]; G.usos[k] = [mes, mem.m];
  const H = L as unknown as Record<string, string[]>; const tipo = mem.cat === 'perda' ? 'perda' : mem.int < 0 ? 'neg' : 'pos';
  const t = mem.t.trim(); return pick(H[tipo], rnd).replace(/\{Mem\}/g, t.charAt(0).toUpperCase() + t.slice(1)).replace(/\{mem\}/g, t).replace(/\[o\]/g, p.g === 'f' ? 'a' : 'o');
}
