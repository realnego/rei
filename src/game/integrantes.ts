/**
 * Integrantes das facções com vida própria: confiança, amizade, respeito, medo e lealdade separados
 * (lealdade escondida), vida pessoal, grupo de afinidade, decisões sozinhos (sair, mudar de lado,
 * se entregar, ser preso, subir), vagas na hierarquia e ida e volta da cadeia sem duplicar.
 * Regras em data/integrantes.json. Puro: sorteio injetado.
 */
import D from '../../data/integrantes.json';

type Rnd = () => number;
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];

/** Um integrante (o `fnpc` do jogo, com os campos novos). */
export interface Membro {
  id: string; n: string; g?: string; age: number; r: number; rel: number; pers: string; func?: string; loyB?: number; mem?: unknown[];
  conf?: number; amiz?: number; resp?: number; medo?: number; leal?: number; grupo?: string; conhece?: number; desdeCargo?: number;
  vida?: { familia: string; relacionamento: string; financas: string; hobby: string; escolaridade: string; objetivo: string; arrependimento: string; sonho: string; medo: string };
  saude?: number; mente?: number; status?: 'rua' | 'preso' | 'morto' | 'saiu' | 'outro_lado'; presoAte?: number; ferida?: number; trauma?: number; [k: string]: unknown;
}
export const INT = D;

/** Põe os campos novos num integrante (save antigo também). A lealdade nasce do jeito dele. */
export function enriquecer(n: Membro, mes: number, rnd: Rnd = Math.random): Membro {
  const base = n.rel ?? 40;
  n.conf ??= cl(base + (rnd() * 10 - 5)); n.amiz ??= cl(base - 10 + rnd() * 10); n.resp ??= cl(base + 5 + rnd() * 10); n.medo ??= Math.floor(rnd() * 25);
  const lealJeito = /Leal/.test(n.pers) ? 20 : /Traíra/.test(n.pers) ? -30 : /Ganancioso/.test(n.pers) ? -10 : 0;
  n.leal ??= cl(base * 0.6 + 20 + lealJeito + rnd() * 15);
  n.grupo ??= /Traíra|Ganancioso/.test(n.pers) ? 'ambiciosos' : /Leal/.test(n.pers) ? 'leais' : n.age > 38 ? 'veteranos' : rnd() < 0.2 ? 'arrependidos' : rnd() < 0.25 ? 'criticos' : rnd() < 0.3 ? 'velhos_amigos' : 'leais';
  const V = D.vida; n.vida ??= { familia: pick(V.familia, rnd), relacionamento: pick(V.relacionamento, rnd), financas: pick(V.financas, rnd), hobby: pick(V.hobby, rnd), escolaridade: pick(V.escolaridade, rnd), objetivo: pick(V.objetivo, rnd), arrependimento: pick(V.arrependimento, rnd), sonho: pick(V.sonho, rnd), medo: pick(V.medo, rnd) };
  n.saude ??= 80; n.mente ??= 65; n.conhece ??= 0; n.status ??= 'rua'; n.desdeCargo ??= mes;
  return n;
}
/** Mexe nos atributos de relação (e mantém o `rel` antigo coerente). */
export function mexer(n: Membro, d: { conf?: number; amiz?: number; resp?: number; medo?: number; leal?: number }): void {
  if (d.conf) n.conf = cl((n.conf ?? 50) + d.conf); if (d.amiz) n.amiz = cl((n.amiz ?? 50) + d.amiz); if (d.resp) n.resp = cl((n.resp ?? 50) + d.resp);
  if (d.medo) n.medo = cl((n.medo ?? 0) + d.medo); if (d.leal) n.leal = cl((n.leal ?? 50) + d.leal);
  n.rel = Math.round(((n.conf ?? 50) + (n.amiz ?? 50) + (n.resp ?? 50)) / 3);
}
/** O que o jogador já sabe do integrante (lealdade nunca aparece direto). */
export function revelado(n: Membro): { atributos: boolean; vida: boolean; sonhos: boolean } {
  const c = n.conhece ?? 0; return { atributos: c >= 1, vida: c >= 2, sonhos: c >= 4 };
}
/** O que o integrante decidiu sozinho no mês. */
export interface Decisao { tipo: 'sai' | 'muda_lado' | 'se_entrega' | 'preso' | 'morre' | 'sobe' | 'questiona' | 'volta' | 'ferida_curou'; n: Membro; t: string }

/** O mês de um integrante. `vagaAcima` diz se tem lugar no cargo de cima; `guerra` se a facção tá em guerra. */
export function mesMembro(n: Membro, c: { mes: number; vagaAcima: boolean; guerra: boolean; crise: boolean }, rnd: Rnd = Math.random): Decisao | null {
  const A = D.autonomia; enriquecer(n, c.mes, rnd);
  if (n.status === 'preso') { if ((n.presoAte || 0) <= c.mes) { n.status = 'rua'; return { tipo: 'volta', n, t: `${n.n} saiu da cadeia e voltou pra área.` }; } return null; }
  if (n.status !== 'rua') return null;
  if (c.mes % 12 === 0) n.age++;
  if (n.ferida && n.ferida <= c.mes) { n.ferida = 0; return { tipo: 'ferida_curou', n, t: `${n.n} se recuperou do ferimento.` }; }
  if ((n.trauma || 0) > 0) n.trauma = Math.max(0, (n.trauma || 0) - 2);
  const leal = n.leal ?? 50, arr = n.grupo === 'arrependidos';
  const r = rnd();
  const pSai = (arr ? A.sai_arrependido : A.sai) * (1 + (n.trauma || 0) / 50) * (c.crise ? 1.5 : 1);
  const pLado = leal < 25 ? A.muda_lado * 3 : 0;
  const pEntrega = arr ? A.se_entrega : 0;
  const pPreso = A.preso; const pMorre = c.guerra ? A.morre_guerra : 0; const pSobe = c.vagaAcima && n.r < 6 ? A.sobe * (n.grupo === 'ambiciosos' ? 2 : 1) : 0;
  const pQuest = (n.grupo === 'criticos' || n.grupo === 'veteranos') ? A.questiona : 0;
  let acc = 0;
  if (r < (acc += pSai)) { n.status = 'saiu'; return { tipo: 'sai', n, t: `${n.n} largou a facção. Diz que quer ${n.vida!.objetivo}.` }; }
  if (r < (acc += pLado)) { n.status = 'outro_lado'; return { tipo: 'muda_lado', n, t: `${n.n} mudou de lado e foi pra outra organização.` }; }
  if (r < (acc += pEntrega)) { n.status = 'preso'; n.presoAte = c.mes + 12 + Math.floor(rnd() * 24); return { tipo: 'se_entrega', n, t: `${n.n} se entregou à Justiça. Disse que cansou de fugir.` }; }
  if (r < (acc += pPreso)) { n.status = 'preso'; n.presoAte = c.mes + A.pena_meses[0] + Math.floor(rnd() * (A.pena_meses[1] - A.pena_meses[0])); return { tipo: 'preso', n, t: `${n.n} rodou numa operação e foi preso.` }; }
  if (r < (acc += pMorre)) { n.status = 'morto'; return { tipo: 'morre', n, t: `${n.n} morreu num conflito.` }; }
  if (r < (acc += pSobe)) { n.r++; n.desdeCargo = c.mes; return { tipo: 'sobe', n, t: `${n.n} foi promovido.` }; }
  if (r < (acc += pQuest)) return { tipo: 'questiona', n, t: `${n.n} questionou uma decisão do comando na frente de todo mundo.` };
  return null;
}
/** Tem vaga no cargo? */
export function temVaga(cargo: number, ocupantes: number): boolean { return ocupantes < (D.vagas[cargo] ?? 1); }
/** Pode subir: tempo no cargo, vaga e avaliação. Se não, diz por quê (e quem passou na frente). */
export function promocao(jogador: { rank: number; desdeCargo: number; mes: number }, membros: Membro[], rnd: Rnd = Math.random): { ok: boolean; motivo?: string; rival?: Membro } {
  const nr = jogador.rank + 1; const ocup = membros.filter(m => m.r === nr && m.status === 'rua').length;
  if (jogador.mes - jogador.desdeCargo < (D.meses_no_cargo[nr] ?? 6)) return { ok: false, motivo: 'pouco tempo no cargo' };
  if (!temVaga(nr, ocup)) { const rival = membros.filter(m => m.r === jogador.rank && m.status === 'rua').sort((a, b) => (b.resp ?? 0) - (a.resp ?? 0))[0]; return { ok: false, motivo: 'não tem vaga', rival: rnd() < 0.5 ? rival : undefined }; }
  return { ok: true };
}
/** Fase narrativa do cargo. */
export const faseDoCargo = (r: number) => D.cargos_narrativos[Math.max(0, Math.min(D.cargos_narrativos.length - 1, r))];
