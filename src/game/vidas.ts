/**
 * A vida que acontece sozinha: NPCs envelhecem, estudam, trabalham, namoram, casam, têm filhos,
 * se mudam, se separam, são presos, morrem — e se relacionam entre si. Só quem importa pro
 * protagonista (família próxima, amigos, descendentes) é simulado em detalhe; o resto só envelhece.
 * Gente morta e esquecida é apagada pra o save não crescer sem fim (a linhagem dos protagonistas fica).
 * Regras em data/vidas.json. Puro: sorteio injetado.
 */
import D from '../../data/vidas.json';
import N from '../../data/pessoas_nomes.json';
import CID from '../../data/cidade_mapa.json';
import { type Gente, type Pessoa, novaPessoa, ligarFilho, unir, separar, laco, mexerLaco, evoluir, envelhecerPsique, esmaecer, lembrar, idade, vivo, distancia, cronica, afinidade, parentesco } from './gente';

type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const cl = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const VD = D;

const LUGARES = (CID as unknown as { PLACES: { n: string }[] }).PLACES.map(x => x.n);
/** Índice do lugar no mapa pelo nome (ou -1). */
export const lugarPorNome = (n: string) => LUGARES.indexOf(n);
/**
 * Quem mora na mesma casa: a pessoa, o cônjuge que vive junto (união ou casamento, vivo, mesmo bairro) e os filhos
 * vivos que ainda moram com os pais no mesmo bairro. Preso ou falecido não muda de endereço.
 */
export function domicilio(G: Gente, p: Pessoa): string[] {
  const mesmo = (q?: Pessoa) => !!q && q.status === 'vivo' && (q.bairro == null || p.bairro == null || q.bairro === p.bairro);
  const casa = [p.id]; const c = p.conj ? G.p[p.conj] : undefined;
  if (c && p.uniao && p.uniao.tipo !== 'namoro' && mesmo(c)) casa.push(c.id);
  for (const pai of casa.slice()) for (const f of G.p[pai].filhos) { const k = G.p[f]; if (k && k.mora === 'pais' && mesmo(k) && !casa.includes(k.id)) casa.push(k.id); }
  return casa;
}
/**
 * Mudança de bairro de verdade: troca o bairro de todo mundo da casa de uma vez (família, laços, bens e memórias ficam).
 * Não acontece se o protagonista mora junto (a casa dele é decisão do jogador) ou se o destino é o mesmo bairro.
 * Devolve quem mudou (vazio = não mudou).
 */
export function mudarDeBairro(G: Gente, p: Pessoa, destino: number, mes: number): string[] {
  if (destino < 0 || destino === p.bairro) return [];
  const casa = domicilio(G, p); if (casa.includes(G.eu)) return [];
  for (const id of casa) { const q = G.p[id]; q.bairro = destino; lembrar(q, mes, `a mudança pra ${LUGARES[destino]}`, 'marcante', id === p.id ? 40 : 30, casa.filter(x => x !== id)); }
  return casa;
}

/** Uma notícia da vida de alguém. `imp` alto = vale avisar o jogador. */
export interface Fato { tipo: string; t: string; ids: string[]; imp: number }
const gen = (p: Pessoa, t: string) => t.replace(/\[o\]/g, p.g === 'f' ? 'a' : 'o');
/** Só entra na crônica o que é da família do protagonista (ou da linhagem). */
const daFamilia = (G: Gente, ids: string[]) => ids.some(id => id === G.eu || !!parentesco(G, G.eu, id));
const fato = (tipo: string, p: Pessoa, x = '', ids: string[] = [], imp = 1): Fato => ({ tipo, t: gen(p, ((D.noticias as Record<string, string>)[tipo] || '{n}').replace('{n}', p.n).replace('{x}', x)), ids: [p.id, ...ids], imp });

/** Profissão no gênero da pessoa: "professor(a)" vira "professora" ou "professor". */
export function genero(prof: string, g: 'm' | 'f'): string { return g === 'f' ? prof.replace(/o\(a\)/g, 'a').replace(/or\(a\)/g, 'ora').replace(/\(a\)/g, '') : prof.replace(/\(a\)/g, ''); }
/** Um nome novo de pessoa (sobrenome dado). */
export function nome(g: 'm' | 'f', rnd: Rnd): string { const L = g === 'm' ? [...N.MN, ...(N.MNX || [])] : [...N.FN, ...(N.FNX || [])]; return pick(L, rnd); }
export const sobrenome = (rnd: Rnd) => pick(N.SNX, rnd);

/** Quem é simulado em detalhe (recalcula 1x por ano). */
export function marcarDetalhe(G: Gente, mes: number): void {
  const d = distancia(G, G.eu, 3); const linha = linhagem(G);
  for (const p of Object.values(G.p)) {
    const l = G.l[G.eu < p.id ? `${G.eu}|${p.id}` : `${p.id}|${G.eu}`];
    p.det = (d.has(p.id) || linha.has(p.id) || (l && (l.amiz >= 30 || l.tipo === 'ex' || l.tipo === 'romance')) || p.papel === 'amigo') ? 1 : 0;
  }
  void mes;
}
/** Protagonistas de todas as gerações, seus ancestrais diretos e descendentes (ficam pra sempre na árvore). */
export function linhagem(G: Gente): Set<string> {
  const S = new Set<string>(); const protas = Object.values(G.p).filter(p => p.protag).map(p => p.id);
  const sobe = (id?: string, k = 0) => { if (!id || !G.p[id] || k > 3) return; S.add(id); sobe(G.p[id].pai, k + 1); sobe(G.p[id].mae, k + 1); };
  const desce = (id: string, k = 0) => { if (!G.p[id] || k > 6) return; S.add(id); const P = G.p[id]; if (P.conj) S.add(P.conj); for (const e of P.exs) if (P.filhos.some(f => G.p[f]?.pai === e.id || G.p[f]?.mae === e.id)) S.add(e.id); for (const f of P.filhos) desce(f, k + 1); };
  for (const id of protas) { sobe(id); desce(id); }
  return S;
}

function morre(G: Gente, p: Pessoa, mes: number, causa: string, rnd: Rnd, out: Fato[]): void {
  p.status = 'morto'; p.morte = mes; p.causa = causa;
  if (p.conj && G.p[p.conj]) { const c = G.p[p.conj]; c.conj = undefined; c.uniao = undefined; c.exs.push({ id: p.id, de: p.uniao?.desde ?? mes, ate: mes }); }
  // quem gostava sente
  for (const id of [p.pai, p.mae, p.conj, ...p.filhos].filter(Boolean) as string[]) { const q = G.p[id]; if (vivo(q)) { evoluir(q, 'luto', mes, rnd); lembrar(q, mes, `a morte de ${p.n}`, 'perda', -80, [p.id]); } }
  out.push(fato('morte', p, causa, [], p.det ? 3 : 1));
  if (p.det && daFamilia(G, [p.id])) cronica(G, mes, `Falecimento de ${p.n} ${p.sn}`.trim(), 'falecimento', [p.id]);
}
const escolaridade = (p: Pessoa) => (p.esc === 'superior' ? 'superior' : p.esc === 'medio' ? 'medio' : 'fundamental');

/** Cria um parceiro novo pra alguém (gente de fora da família, com vida própria). */
export function novoParceiro(G: Gente, p: Pessoa, mes: number, rnd: Rnd): Pessoa {
  const g: 'm' | 'f' = rnd() < D.uniao_mesmo_genero ? p.g : p.g === 'm' ? 'f' : 'm';
  const a = Math.max(18, idade(p, mes) + Math.round((rnd() - 0.5) * 10));
  const q = novaPessoa(G, { n: nome(g, rnd), sn: sobrenome(rnd), g, nasc: mes - a * 12 - Math.floor(rnd() * 12), cidade: p.cidade, esc: pick(['fundamental', 'medio', 'medio', 'superior'], rnd), mora: 'propria', grana: Math.round(rnd() * 8000) }, rnd);
  q.prof = genero(pick((D.profissoes as Record<string, string[]>)[escolaridade(q)], rnd), q.g); return q;
}

/**
 * Um mês da vida de todo mundo (menos do protagonista, que é o jogador).
 * `protegidos` são ids que o jogo controla agora (o protagonista e os filhos menores dele).
 */
export function vidaMes(G: Gente, mes: number, rnd: Rnd = Math.random, protegidos: string[] = []): Fato[] {
  const out: Fato[] = []; const C = D.chances; const M = D.mortalidade; const jan = mes % 12 === 0;
  if (jan) marcarDetalhe(G, mes);
  const todos = Object.values(G.p).filter(vivo);
  for (const p of todos) {
    if (p.id === G.eu) continue;
    const a = idade(p, mes);
    if (jan) { envelhecerPsique(p, mes); esmaecer(p, 12); p.saude = cl(p.saude + (a < 40 ? 1 : a < 60 ? -0.5 : -2) + (rnd() - 0.5) * 6); }
    // mortalidade (todo mundo)
    const anual = Math.min(M.max_ano, M.base * Math.exp(M.k * (a - 30)) * (p.saude < 35 ? M.saude_baixa : 1));
    if (rnd() < anual / 12) { morre(G, p, mes, a < 50 ? pick(M.causas_jovem, rnd) : pick(M.causas_velho, rnd), rnd, out); continue; }
    if (!p.det || protegidos.includes(p.id)) continue;
    if (p.status === 'preso') { if ((p as Pessoa & { soltoEm?: number }).soltoEm! <= mes) { p.status = 'vivo'; out.push(fato('solto', p, '', [], 2)); if (daFamilia(G, [p.id])) cronica(G, mes, `${p.n} sai da cadeia`, 'libertacao', [p.id]); } continue; }
    if (p.status === 'sumido') { if (rnd() < C.sumido_volta / 4) { p.status = 'vivo'; out.push(fato('sumido_volta', p, '', [], 3)); } continue; }
    if (a < 18) continue;
    const renda = (D.renda as Record<string, number>)[p.prof ? (a >= D.chances.aposenta_idade ? 'aposentado' : escolaridade(p)) : 'nenhuma'];
    p.grana = Math.max(0, Math.round(p.grana + renda * (1 - D.renda.custo_vida)));
    const r = () => rnd();
    // estudo e trabalho
    if (a === 18 && !p.esc) p.esc = 'medio';
    if (a >= 18 && a <= 24 && p.esc === 'medio' && !(p as { fac?: number }).fac && r() < C.faculdade / 60 * (p.psy.b.O + p.psy.b.C) / 100) { (p as { fac?: number }).fac = mes; (p as { curso?: string }).curso = pick(D.cursos, rnd); out.push(fato('faculdade', p, (p as { curso?: string }).curso, [], 2)); }
    const fac = (p as { fac?: number }).fac; if (fac && mes - fac >= C.formatura_meses && p.esc !== 'superior') { p.esc = 'superior'; p.prof = genero((p as { curso?: string }).curso ? profDoCurso((p as { curso?: string }).curso!) : pick(D.profissoes.superior, rnd), p.g); out.push(fato('formatura', p, (p as { curso?: string }).curso || '', [], 3)); if (daFamilia(G, [p.id])) cronica(G, mes, `Formatura de ${p.n} em ${(p as { curso?: string }).curso}`, 'formatura', [p.id]); lembrar(p, mes, `a formatura em ${(p as { curso?: string }).curso}`, 'conquista', 80); continue; }
    if (!p.prof && a < 62 && r() < C.emprego) { p.prof = genero(pick((D.profissoes as Record<string, string[]>)[escolaridade(p)], rnd), p.g); out.push(fato('emprego', p, p.prof)); continue; }
    if (p.prof && a < 62 && r() < C.desemprego) { const j = p.prof; p.prof = undefined; evoluir(p, 'desemprego', mes, rnd); lembrar(p, mes, `quando perdeu o trampo de ${j}`, 'negativa', -50); out.push(fato('desemprego', p, j, [], 2)); continue; }
    if (p.prof && r() < C.sucesso) { evoluir(p, 'sucesso', mes, rnd); p.grana += 3000; out.push(fato('sucesso', p)); continue; }
    if (a === D.chances.aposenta_idade && p.prof && jan) { out.push(fato('aposenta', p, '', [], 2)); lembrar(p, mes, 'a aposentadoria', 'marcante', 50); }
    if (p.mora === 'pais' && a >= 20 && r() < C.sai_de_casa * (p.prof ? 2 : 0.5) * (p.conj ? 2 : 1)) { p.mora = 'propria'; out.push(fato('sai_de_casa', p, '', [], 2)); continue; }
    // amor (o par do protagonista é decidido pelo jogador, não aqui)
    const doEu = p.conj === G.eu;
    if (!p.conj && a >= 18 && a <= 65 && r() < C.namoro * (p.psy.b.E / 60)) { const q = novoParceiro(G, p, mes, rnd); unir(G, p.id, q.id, 'namoro', mes); mexerLaco(G, p.id, q.id, { amiz: 40, intim: 30, conf: 20 }, mes); q.det = 1; out.push(fato('namoro', p, q.n, [q.id], 1)); continue; }
    if (!doEu && p.conj && p.uniao?.tipo === 'namoro' && mes - p.uniao.desde >= 12 && r() < C.casamento) { const q = G.p[p.conj]; unir(G, p.id, q.id, 'casamento', mes); p.uniao!.desde = mes; q.uniao!.desde = mes; evoluir(p, 'casamento', mes, rnd); evoluir(q, 'casamento', mes, rnd); lembrar(p, mes, `o casamento com ${q.n}`, 'romantica', 85, [q.id]); out.push(fato('casamento', p, q.n, [q.id], 3)); if (daFamilia(G, [p.id, q.id])) cronica(G, mes, `Casamento de ${p.n} e ${q.n}`, 'casamento', [p.id, q.id]); continue; }
    if (!doEu && p.conj && r() < C.separacao * (1 + (laco(G, p.id, p.conj, mes).ress / 30)) * (afinidade(p, G.p[p.conj]) < 45 ? 2 : 1)) { const q = G.p[p.conj]; separar(G, p.id, q.id, mes); evoluir(p, 'separacao', mes, rnd); evoluir(q, 'separacao', mes, rnd); out.push(fato('separacao', p, q.n, [q.id], 2)); if (daFamilia(G, [p.id, q.id])) cronica(G, mes, `${p.n} e ${q.n} se separam`, 'separacao', [p.id, q.id]); continue; }
    const mae = p.g === 'f' ? p : p.conj ? G.p[p.conj] : undefined;
    if (!doEu && p.conj && mae && mae.g === 'f' && p.uniao?.tipo !== 'namoro' && idade(mae, mes) >= D.fertil.mae_min && idade(mae, mes) <= D.fertil.mae_max && p.filhos.length < C.filhos_max && r() < C.filho / (1 + p.filhos.length * 0.8) && p.g === 'f') {
      const pai = G.p[p.conj]; const g: 'm' | 'f' = r() < 0.5 ? 'm' : 'f';
      let nk = nome(g, rnd); for (let t = 0; t < 8 && [p.n, pai?.n].includes(nk); t++) nk = nome(g, rnd);
      const k = novaPessoa(G, { n: nk, sn: (pai && pai.g === 'm' ? pai.sn : p.sn) || p.sn, g, nasc: mes, cidade: p.cidade, mora: 'pais', bairro: p.bairro }, rnd);
      ligarFilho(G, p.id, k.id); if (pai) ligarFilho(G, pai.id, k.id); k.det = 1;
      for (const x of [p, pai]) if (x) { evoluir(x, 'filho', mes, rnd); lembrar(x, mes, `o nascimento de ${k.n}`, 'familiar', 90, [k.id]); mexerLaco(G, x.id, k.id, { amiz: 60, intim: 50, conf: 50 }, mes); }
      out.push(fato('nascimento', p, k.n, [k.id], 3)); if (daFamilia(G, [k.id, p.id])) cronica(G, mes, `Nasce ${k.n}, filh${g === 'f' ? 'a' : 'o'} de ${p.n}`, 'nascimento', [k.id, p.id]); continue;
    }
    // compras, mudança de bairro e curso (lote 05, parte 5): só quem tem a grana guardada compra
    const X = p as Pessoa & { carro?: string; casaP?: boolean; cursoL?: string };
    if (!X.carro && a >= 20 && p.grana >= D.compras.carro.preco && r() < C.compra_carro * (p.psy.ambicao / 50)) { X.carro = pick(D.compras.carro.itens, rnd); p.grana -= D.compras.carro.preco; lembrar(p, mes, `quando comprou ${X.carro}`, 'marcante', 40); out.push(fato('compra_carro', p, X.carro, [], 1)); continue; }
    if (!X.casaP && a >= 25 && p.mora !== 'pais' && p.grana >= D.compras.casa.preco && r() < C.casa_propria) { X.casaP = true; p.mora = 'propria'; p.grana -= D.compras.casa.preco; evoluir(p, 'sucesso', mes, rnd); lembrar(p, mes, 'a chave da casa própria', 'marcante', 80); out.push(fato('casa_propria', p, '', [], 2)); if (daFamilia(G, [p.id])) cronica(G, mes, `${p.n} compra a casa própria`, 'imovel', [p.id]); continue; }
    if (p.cidade === 'Recife' && p.mora !== 'pais' && r() < C.muda_bairro) {
      // lote 07: muda de verdade (o bairro e a casa toda) no mesmo passo que vira notícia
      const ops = D.bairros_mudanca.map(lugarPorNome).filter(i => i >= 0 && i !== p.bairro); const nb = ops.length ? pick(ops, rnd) : -1;
      const foi = nb >= 0 ? mudarDeBairro(G, p, nb, mes) : [];
      if (foi.length) { out.push(fato(foi.length > 1 ? 'muda_bairro_familia' : 'muda_bairro', p, LUGARES[nb], foi.filter(x => x !== p.id), 1)); continue; }
    }
    if (!X.cursoL && a >= 18 && a < 55 && r() < C.curso * (p.psy.b.O / 50)) { X.cursoL = pick(D.cursos_livres, rnd); out.push(fato('curso', p, X.cursoL, [], 1)); continue; }
    // reviravoltas
    if (p.cidade === 'Recife' && a >= 20 && r() < C.muda_cidade) { p.cidade = pick(D.cidades, rnd); evoluir(p, 'mudanca', mes, rnd); out.push(fato('muda_cidade', p, p.cidade, [], 2)); continue; }
    if (p.cidade !== 'Recife' && r() < C.volta_cidade / 4) { const c = p.cidade; p.cidade = 'Recife'; out.push(fato('volta_cidade', p, c, [], 2)); continue; }
    if (r() < C.preso * (p.psy.valores.includes('quebrada') ? 4 : 0.5)) { p.status = 'preso'; (p as Pessoa & { soltoEm?: number }).soltoEm = mes + D.chances.solto_meses[0] + Math.floor(r() * (D.chances.solto_meses[1] - D.chances.solto_meses[0])); evoluir(p, 'prisao', mes, rnd); out.push(fato('preso', p, '', [], 2)); if (daFamilia(G, [p.id])) cronica(G, mes, `${p.n} é preso`, 'prisao', [p.id]); continue; }
    if (r() < C.negocio * (p.psy.ambicao / 50) && p.grana > 5000) { const n = pick(D.negocios, rnd); p.grana -= 5000; (p as { negocio?: string }).negocio = n; out.push(fato('negocio', p, n, [], 2)); if (daFamilia(G, [p.id])) cronica(G, mes, `${p.n} abre ${n}`, 'negocio', [p.id]); continue; }
    if (r() < C.aperto) { p.grana = Math.round(p.grana * 0.4); evoluir(p, 'aperto', mes, rnd); out.push(fato('aperto', p, '', [], 1)); }
  }
  out.push(...redeMes(G, mes, rnd));
  if (jan) podar(G, mes);
  return out;
}
const profDoCurso = (c: string) => ({ Enfermagem: 'enfermeiro(a)', Direito: 'advogado(a)', Administração: 'administrador(a)', Pedagogia: 'professor(a)', Engenharia: 'engenheiro(a)', Medicina: 'médico(a)', Contabilidade: 'contador(a)', 'Ciência da Computação': 'programador(a)', Psicologia: 'psicólogo(a)', 'Serviço Social': 'assistente social' } as Record<string, string>)[c] || 'profissional liberal';

/** Pares possíveis pra um acontecimento entre NPCs. */
function pares(G: Gente, quem: string): [Pessoa, Pessoa][] {
  const eu = G.p[G.eu]; if (!eu) return []; const V = (id?: string) => (id && vivo(G.p[id]) ? G.p[id] : undefined);
  const familia = Object.values(G.p).filter(p => vivo(p) && p.det && p.id !== G.eu && parentesco(G, G.eu, p.id) && !['namorado', 'namorada', 'ex', 'marido', 'esposa', 'companheiro', 'companheira'].includes(parentesco(G, G.eu, p.id)!));
  const amigos = Object.values(G.p).filter(p => vivo(p) && p.papel === 'amigo');
  const irmaos = familia.filter(p => ['irmão', 'irmã'].includes(parentesco(G, G.eu, p.id)!));
  const out: [Pessoa, Pessoa][] = []; const todos = (A: Pessoa[], B: Pessoa[]) => { for (const a of A) for (const b of B) if (a.id !== b.id) out.push([a, b]); };
  switch (quem) {
    case 'amigos': todos(amigos, amigos); break;
    case 'irmaos': todos(irmaos, irmaos); break;
    case 'familia': todos(familia, familia); break;
    case 'sogra': { const P = [V(eu.pai), V(eu.mae)].filter(Boolean) as Pessoa[]; const c = V(eu.conj); if (c) todos(P, [c]); break; }
    case 'cunhada': { const c = V(eu.conj); if (c) todos(irmaos, [c]); break; }
    case 'ex_amigo': { const ex = eu.exs.map(e => V(e.id)).filter(Boolean) as Pessoa[]; todos(ex, amigos); break; }
  }
  return out;
}
/** Acontecimentos entre NPCs (sem o jogador), guiados pela afinidade e pelo histórico do laço. */
export function redeMes(G: Gente, mes: number, rnd: Rnd): Fato[] {
  const R = D.rede; const out: Fato[] = [];
  // laços andam sozinhos: ressentimento cura devagar, contato esfria se ninguém se fala
  if (mes % 3 === 0) for (const [k, l] of Object.entries(G.l)) { const [a, b] = k.split('|'); if (!vivo(G.p[a]) || !vivo(G.p[b])) continue; if (a === G.eu || b === G.eu) continue; l.ress = cl(l.ress - 1.2); l.amiz = cl(l.amiz + (l.afin - 50) * 0.02 - (G.p[a].cidade !== G.p[b].cidade ? 0.8 : 0)); }
  if (rnd() > R.evento_mes) return out;
  const evs = [...R.eventos].sort(() => rnd() - 0.5);
  for (const e of evs) {
    const ps = pares(G, e.quem); if (!ps.length) continue; const [a, b] = ps[Math.floor(rnd() * ps.length)]; const l = laco(G, a.id, b.id, mes);
    const ok = e.cond === 'qualquer' || (e.cond === 'afin_alta' && l.afin >= 58) || (e.cond === 'afin_baixa' && l.afin <= 45) || (e.cond === 'ress_alto' && l.ress >= 25) || (e.cond === 'longe' && a.cidade !== b.cidade) || (e.cond === 'ambos_solteiros' && !a.conj && !b.conj && a.g !== b.g);
    if (!ok) continue;
    if (e.uniao) unir(G, a.id, b.id, 'namoro', mes); else mexerLaco(G, a.id, b.id, (e.fx || {}) as unknown as Record<string, number>, mes);
    lembrar(a, mes, e.t.replace('{n}', a.n).replace('{x}', b.n), 'marcante', e.fx && ((e.fx as unknown as Record<string, number>).ress || 0) > 0 ? -40 : 40, [b.id]);
    out.push({ tipo: 'rede_' + e.id, t: e.t.replace('{n}', a.n).replace('{x}', b.n), ids: [a.id, b.id], imp: 2 });
    if (out.length >= R.max_noticias) break; break;
  }
  return out;
}
/** Apaga quem morreu há muito tempo e não é da linhagem nem lembrado por ninguém vivo (save não cresce sem fim). */
export function podar(G: Gente, mes: number): number {
  const linha = linhagem(G); let n = 0;
  for (const p of Object.values(G.p)) {
    if (linha.has(p.id) || p.id === G.eu) { if (p.status === 'morto' && mes - (p.morte || mes) > 240) { p.mem = p.mem.slice(0, 3); } continue; }
    const morto = p.status === 'morto' && mes - (p.morte || mes) > 120; const esquecido = !p.det && p.status !== 'morto' && Object.values(G.p).length > 450 && !Object.keys(G.l).some(k => k.includes(p.id) && G.l[k].amiz > 30);
    if (morto || esquecido) { delete G.p[p.id]; n++; }
  }
  if (n) { for (const k of Object.keys(G.l)) { const [a, b] = k.split('|'); if (!G.p[a] || !G.p[b]) delete G.l[k]; } for (const p of Object.values(G.p)) { p.filhos = p.filhos.filter(f => G.p[f]); p.exs = p.exs.filter(e => G.p[e.id]); if (p.conj && !G.p[p.conj]) p.conj = undefined; if (p.pai && !G.p[p.pai]) p.pai = undefined; if (p.mae && !G.p[p.mae]) p.mae = undefined; } }
  return n;
}
