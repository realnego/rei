/**
 * Legado e continuidade por gerações: quem pode assumir quando o protagonista morre ou passa o bastão,
 * partilha da herança (Código Civil simplificado, ver data/heranca.json), reputação do sobrenome e
 * falas de quem conheceu a família. Puro: sorteio injetado.
 * Design: prompt "Gerações 2.0", partes 14 a 19.
 */
import H from '../../data/heranca.json';
import { type Gente, type Pessoa, idade, vivo, parentesco, cronica } from './gente';

type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
export const HD = H;

/** Descendentes adultos vivos (filhos, netos, bisnetos…), mais perto primeiro. */
export function descendentesAdultos(G: Gente, de: string, mes: number): Pessoa[] {
  const out: Pessoa[] = []; const fila: [string, number][] = (G.p[de]?.filhos || []).map(f => [f, 1]);
  while (fila.length) { const [id, d] = fila.shift()!; const p = G.p[id]; if (!p) continue; if (vivo(p) && p.status !== 'sumido' && idade(p, mes) >= 18) out.push(p); if (d < 4) for (const f of p.filhos) fila.push([f, d + 1]); }
  return out;
}
/** Quem pode virar protagonista: descendentes adultos; se não houver, outros parentes adultos (irmãos, sobrinhos). Nunca menor de idade. */
export function elegiveis(G: Gente, de: string, mes: number): { p: Pessoa; rel: string; outro?: boolean }[] {
  const d = descendentesAdultos(G, de, mes).map(p => ({ p, rel: parentesco(G, de, p.id) || 'descendente' }));
  if (d.length) return d;
  return Object.values(G.p).filter(p => vivo(p) && p.status !== 'sumido' && p.id !== de && idade(p, mes) >= 18 && ['irmão', 'irmã', 'sobrinho', 'sobrinha', 'primo', 'prima'].includes(parentesco(G, de, p.id) || '')).map(p => ({ p, rel: parentesco(G, de, p.id)!, outro: true }));
}
/** Pode passar o bastão em vida? */
export function podeTransferir(G: Gente, eu: string, mes: number, ultimaTroca?: number): { ok: boolean; motivo?: string } {
  const p = G.p[eu]; if (!p) return { ok: false, motivo: 'sem protagonista' };
  if (idade(p, mes) < H.transferencia.idade_min) return { ok: false, motivo: `só a partir dos ${H.transferencia.idade_min} anos` };
  if (ultimaTroca != null && mes - ultimaTroca < H.transferencia.intervalo_meses) return { ok: false, motivo: 'a última troca foi há pouco tempo' };
  if (!descendentesAdultos(G, eu, mes).length) return { ok: false, motivo: 'nenhum descendente adulto' };
  return { ok: true };
}

/** Um bem do espólio. `ilicito` nunca entra; `comum` diz se foi adquirido na união (estimado se não souber). */
export interface Bem { n: string; v: number; tipo: string; ilicito?: boolean; sentimental?: boolean }
export interface Partilha { bruto: number; ilicitoFora: number; dividas: number; liquido: number; meacao?: { id: string; v: number }; partes: { id: string; v: number; rel: string; itcmd: number }[]; vacante: number; regras: string[] }

/**
 * Partilha simplificada do espólio. `fracComum` = parte do patrimônio feita durante a união (comunhão parcial).
 * `renuncias` = quem renunciou (a parte acresce aos outros da mesma classe).
 */
export function partilhar(G: Gente, morto: string, bens: Bem[], dividas: number, mes: number, o: { fracComum?: number; renuncias?: string[] } = {}): Partilha {
  const P = G.p[morto]; const regras: string[] = [];
  const ilicitoFora = bens.filter(b => b.ilicito).reduce((a, b) => a + b.v, 0); if (ilicitoFora) regras.push('Produto de crime não entra na herança (perdimento, CP art. 91, II).');
  const bruto = bens.filter(b => !b.ilicito).reduce((a, b) => a + b.v, 0);
  let liquido = Math.max(0, bruto - dividas); if (dividas > bruto) regras.push('As dívidas passam do valor da herança: os herdeiros não pagam o resto (CC art. 1.792).');
  const out: Partilha = { bruto, ilicitoFora, dividas, liquido, partes: [], vacante: 0, regras };
  const ren = new Set(o.renuncias || []); const vivoOk = (id?: string) => !!id && vivo(G.p[id]) && !ren.has(id);
  // meação do cônjuge/companheiro (comunhão parcial)
  const conj = vivoOk(P?.conj) && P.uniao && P.uniao.tipo !== 'namoro' ? P.conj! : undefined;
  let particular = liquido;
  if (conj) { const comuns = liquido * Math.max(0, Math.min(1, o.fracComum ?? 0.5)); out.meacao = { id: conj, v: Math.round(comuns / 2) }; liquido -= comuns / 2; particular = liquido - comuns / 2; regras.push('Metade dos bens comuns é meação de quem foi casado ou viveu em união (comunhão parcial, CC art. 1.658).'); }
  // classe dos descendentes, com representação (neto herda a parte do pai que já morreu)
  const estirpes: { ids: string[]; rel: string }[] = [];
  for (const f of P?.filhos || []) {
    if (vivoOk(f)) estirpes.push({ ids: [f], rel: parentesco(G, morto, f) || 'filho' });
    else if (!ren.has(f) && G.p[f]) { const netos = (G.p[f].filhos || []).filter(vivoOk); if (netos.length) estirpes.push({ ids: netos, rel: 'neto' }); }
  }
  const add = (id: string, v: number, rel: string) => { const isento = v <= H.itcmd.isento_ate; const it = isento ? 0 : Math.round(v * H.itcmd.aliquota); out.partes.push({ id, v: Math.round(v - it), rel, itcmd: it }); };
  if (estirpes.length) {
    regras.push('Os filhos herdam em partes iguais; neto entra no lugar do pai que já morreu (CC arts. 1.829, 1.835 e 1.851).');
    if (conj) {
      const n = estirpes.length; const ascTodos = estirpes.every(e => e.ids.every(id => [G.p[id]?.pai, G.p[id]?.mae].includes(conj) || (G.p[G.p[id]?.pai || '']?.pai === conj || G.p[G.p[id]?.mae || '']?.mae === conj)));
      let qc = particular / (n + 1); if (ascTodos) qc = Math.max(qc, particular / 4);
      add(conj, qc, parentesco(G, morto, conj) || 'cônjuge'); regras.push('Quem foi casado também herda nos bens particulares, junto com os filhos (CC art. 1.832).');
      liquido -= qc;
    }
    for (const e of estirpes) for (const id of e.ids) add(id, liquido / estirpes.length / e.ids.length, e.rel);
    return out;
  }
  const asc = [P?.pai, P?.mae].filter(vivoOk) as string[];
  if (asc.length) {
    regras.push('Sem filhos, herdam os pais, junto com o cônjuge (CC arts. 1.829 e 1.837).');
    if (conj) { const qc = asc.length === 2 ? liquido / 3 : liquido / 2; add(conj, qc, 'cônjuge'); liquido -= qc; }
    for (const a of asc) add(a, liquido / asc.length, parentesco(G, morto, a) || 'pai/mãe');
    return out;
  }
  if (conj) { add(conj, liquido, 'cônjuge'); regras.push('Sem filhos nem pais vivos, o cônjuge herda tudo (CC art. 1.829, III).'); return out; }
  const col = Object.values(G.p).filter(p => vivoOk(p.id) && ['irmão', 'irmã'].includes(parentesco(G, morto, p.id) || ''));
  const col2 = col.length ? col : Object.values(G.p).filter(p => vivoOk(p.id) && ['sobrinho', 'sobrinha', 'tio', 'tia'].includes(parentesco(G, morto, p.id) || ''));
  if (col2.length) { regras.push('Sem cônjuge, filhos nem pais, herdam os parentes colaterais até o 4º grau (CC art. 1.829, IV).'); for (const c of col2) add(c.id, liquido / col2.length, parentesco(G, morto, c.id) || 'parente'); return out; }
  out.vacante = Math.round(liquido); regras.push('Sem herdeiros: a herança fica vacante e vai pro município (CC art. 1.844).'); return out;
}

/** Reputação do sobrenome: média do que os protagonistas anteriores deixaram (0 a 100) e se pesa pra bem ou mal. */
export function reputacaoFamilia(G: Gente): { v: number; tom: 'bom' | 'ruim' | 'neutro' } {
  const R = (G as Gente & { legado?: { v: number }[] }).legado || []; if (!R.length) return { v: 50, tom: 'neutro' };
  const v = Math.round(R.reduce((a, x) => a + x.v, 0) / R.length); return { v, tom: v >= 60 ? 'bom' : v <= 40 ? 'ruim' : 'neutro' };
}
/** Quanto o nome da família ainda pesa na primeira impressão (some com o tempo de vida própria). */
export function pesoDoNome(mesesComoProtagonista: number): number { return H.legado.peso_inicial * Math.pow(0.5, mesesComoProtagonista / H.legado.meia_vida_meses); }
/** Fala de quem conheceu a família (antepassado protagonista). */
export function falaLegado(G: Gente, eu: string, rnd: Rnd = Math.random): string | null {
  const E = G.p[eu]; if (!E) return null; const ant = Object.values(G.p).filter(p => p.protag && p.id !== eu && parentesco(G, eu, p.id)); if (!ant.length) return null;
  const a = pick(ant, rnd); const rel = parentesco(G, eu, a.id) || 'parente'; const { tom } = reputacaoFamilia(G);
  const f = pick(H.legado.falas[tom], rnd);
  return f.replace(/\{p\}/g, a.n.split(' ')[0]).replace(/\{pp\}/g, rel).replace(/\{av\}/g, rel).replace(/\{mae_pai\}/g, rel).replace(/\{sn\}/g, E.sn || a.sn).replace(/\[o\]/g, E.g === 'f' ? 'a' : 'o');
}
/** Marca a troca de protagonista na crônica e abre a geração nova. */
export function novaGeracao(G: Gente, de: string, para: string, mes: number, porque: 'morte' | 'bastao', rep: number): void {
  const A = G.p[de], B = G.p[para]; if (A?.protag) A.protag.ate = mes;
  (G as Gente & { legado?: { id: string; v: number }[] }).legado = [...((G as Gente & { legado?: { id: string; v: number }[] }).legado || []), { id: de, v: rep }].slice(-6);
  G.ger++; G.eu = para; B.protag = { ger: G.ger, de: mes };
  cronica(G, mes, porque === 'morte' ? `${B.n} assume a história da família depois da morte de ${A?.n}.` : `${A?.n} passa o bastão pra ${B.n}.`, 'protagonista', [de, para]);
}
