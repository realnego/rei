/**
 * Motor de personagens v2 — traduz a pessoa do jogo (o mesmo `face` que já está nos saves) pro visual
 * novo. Passa pelo visual antigo (aparenciaDe), então tudo o que ele já resolve continua valendo:
 * semente estável, roupa equipada, uniforme de profissão e da cadeia, grisalho, rugas, criança,
 * expressão e a herança dos pais (pele, olho, sobrancelha, boca). Nada novo é gravado no save.
 * Documento: docs/arte/motor-personagens-v2.md.
 */
import { aparenciaDe, type RostoDoJogo } from '../desenho/aparencia';
import type { Aparencia } from '../desenho/pessoa';
import { rampaDeCor } from './imagem';
import { compativel, corpoPara, escolherEstavel, hash01, type Manifesto, type Visual } from './regras';

const BARBA = ['', 'rala', 'cavanhaque', 'cheia'];
/** Peças que nunca entram no sorteio de reserva (quando o visual antigo pede algo que ainda não tem arte): só por escolha ou pela regra de estilo. */
const SO_POR_ESCOLHA = ['maio', 'saida_de_praia'];
/** Idade em anos que o visual representa. */
export function idadeDe(f: RostoDoJogo, a: Aparencia): number {
  // kidA vai até 17 (o desenho antigo só trata como criança abaixo de 15; o motor novo tem corpo de 3 a 17)
  if (f.kidA != null && f.kidA < 18) return Math.max(0, Math.round(f.kidA));
  if (f.ageV != null) return Math.round(f.ageV);
  return a.idade === 'velho' ? 68 : a.idade === 'adulto' ? 42 : 22;
}

/** Os itens do slot que servem nesse corpo e idade. */
function servem(M: Manifesto, slot: string, corpo: string, idade: number): string[] {
  return Object.keys(M.itens).filter(id => M.itens[id].slot === slot && M.itens[id].estado !== 'arquivado' && compativel(M, id, corpo, idade)).sort();
}
/** Preferências de quem chama (o jogo): o estilo de cada peça e as peças que NPC não usa (ex.: marca com identidade pendente). */
export interface OpcoesTraducao {
  estilos?: Record<string, string[]>; evitar?: Set<string>;
  /** Expediente (src/game/uniformes.ts → trabalhoDe): peças do uniforme no turno, ou folga (tira o uniforme de trabalho). */
  trabalho?: (f: RostoDoJogo) => { pecas: string[] | null; folga: boolean; tirar?: string[] };
  /** Mulher adulta sem roupa escolhida: chance de vestido/peça inteira e de saia (fixa por pessoa). */
  feminino?: { vestido: number; saia: number };
  /** Quem decide o cabelo (src/game/cabelo.ts → cabeloDe): o corte (ou null = careca), os tons do cabelo e os da sobrancelha. */
  cabelo?: (f: RostoDoJogo, q: { sexo: 'm' | 'f'; idade: number; sem: string; antigo: string; disponiveis: string[]; equivale: (id: string) => string[] }) => { corte: string | null; tons: string[]; sobrancelha: string[] } | null;
}
type Ctx = { M: Manifesto; sem: string; corpo: string; idade: number; est?: string; o: OpcoesTraducao };
/** Escolhe a peça que representa o valor antigo; sem equivalente, cai em qualquer peça do slot (ou em nada).
 * Entre as candidatas, prefere as do estilo da pessoa (f.est) e deixa de fora as que o jogo pediu pra evitar. */
function peca(c: Ctx, slots: string[], tag: string | null, qualquer = true): [string, string] | null {
  const { M, sem, corpo, idade } = c;
  for (const slot of slots) {
    const ok0 = servem(M, slot, corpo, idade), livres = c.o.evitar ? ok0.filter(id => !c.o.evitar!.has(id)) : ok0, ok = livres.length ? livres : ok0; if (!ok.length) continue;
    const eq = tag ? ok.filter(id => (M.itens[id].equivale ?? []).includes(tag)) : [];
    let ids = eq.length ? eq : (qualquer && slot === slots[slots.length - 1] ? ok.filter(id => !(M.itens[id].equivale ?? []).some(e => e.startsWith('uniforme') || e.startsWith('acc:')) && !M.itens[id].substitui && !SO_POR_ESCOLHA.includes(M.itens[id].categoria)) : []);
    if (c.est && c.o.estilos) { const p = ids.filter(id => c.o.estilos![id]?.includes(c.est!)); if (p.length) ids = p; }
    const id = escolherEstavel(sem + slot, ids, i => M.itens[i].peso ?? 1); if (id) return [slot, id];
  }
  return null;
}
/** Peça de rosto pela genética (índice do jogo antigo), pra filho puxar o olho e a boca dos pais. */
function pecaGenetica(M: Manifesto, slot: string, corpo: string, idade: number, indice: number | undefined, sem: string): string | null {
  const ok = servem(M, slot, corpo, idade); if (!ok.length) return null;
  const i = indice != null ? Math.abs(Math.round(indice)) : Math.floor(hash01(sem + slot) * 997);
  return ok[i % ok.length];
}

/** O visual novo de uma pessoa do jogo, ou null se o manifesto ainda não tem corpo pra ela (aí o jogo usa o motor antigo). */
export function visualDe(M: Manifesto, f: RostoDoJogo, o: OpcoesTraducao = {}): Visual | null {
  const a = aparenciaDe(f), sem = a.semente, idade = idadeDe(f, a);
  const corpo = corpoPara(M, a.sexo, idade, sem, a.barriga ? 'gordo' : null);
  if (!corpo) return null;
  const itens: Record<string, string> = {}, rampas: Record<string, string[]> = {};
  const pele = M.rampas.pele as string[][] | undefined, sk = Math.max(0, Math.min(5, (f.sk as number) ?? 2));
  rampas.pele = pele?.[sk] ?? rampaDeCor(a.pele);
  rampas.cabelo = rampaDeCor(a.cabelo.cor); rampas.olhos = rampaDeCor(a.olhos);
  if (M.rampas.metal_ouro) rampas.ouro = M.rampas.metal_ouro as string[];
  if (M.rampas.metal_prata) rampas.prata = M.rampas.metal_prata as string[];
  const est = typeof (f as { est?: unknown }).est === 'string' ? (f as { est: string }).est : undefined, c: Ctx = { M, sem, corpo, idade, est, o };
  const por = (r: [string, string] | null, cor?: string, cor2?: string) => { if (!r) return; itens[r[0]] = r[1]; if (cor) rampas[`${r[1]}:roupa`] = rampaDeCor(cor); if (cor2) rampas[`${r[1]}:roupa2`] = rampaDeCor(cor2); };
  // rosto (genética)
  for (const [slot, ind] of [['cabeca', f.sh], ['olhos', f.ey], ['sobrancelha', f.brow], ['nariz', undefined], ['boca', f.mo]] as [string, number | undefined][]) {
    const id = pecaGenetica(M, slot, corpo, idade, slot === 'cabeca' ? undefined : ind, sem); if (id) itens[slot] = id;
  }
  const cab = o.cabelo?.(f, { sexo: a.sexo, idade, sem, antigo: a.cabelo.estilo, disponiveis: servem(M, 'cabelo', corpo, idade), equivale: id => M.itens[id]?.equivale ?? [] });
  if (cab) { rampas.cabelo = cab.sobrancelha; if (cab.corte && M.itens[cab.corte]) { itens.cabelo = cab.corte; rampas[`${cab.corte}:cabelo`] = cab.tons; } }
  else if (a.cabelo.estilo !== 'careca') por(peca(c, ['cabelo'], 'cabelo:' + a.cabelo.estilo));
  // menor de idade: sem barba, sem rugas, sem joia e sem gravata (a roupa de adulto já não serve no molde infantil)
  const menor = idade < 18;
  if (a.barba > 0 && !menor) por(peca(c, ['barba'], 'barba:' + BARBA[a.barba]));
  if (a.rugas && !menor) por(peca(c, ['idade_rosto'], 'rugas:' + a.rugas, false));
  if (a.cicatriz) por(peca(c, ['marca'], 'rosto:cicatriz', false));
  // roupa (a do visual antigo, que já inclui o que a pessoa equipou e os uniformes)
  if (a.topo.tipo !== 'nenhum') por(peca(c, ['uniforme', 'roupa_cima'], 'topo:' + a.topo.tipo), a.topo.cor, a.topo.cor2);
  if (a.jaqueta) por(peca(c, ['jaqueta'], 'jaqueta:' + a.jaqueta.tipo), a.jaqueta.cor, a.jaqueta.cor2);
  por(peca(c, ['roupa_baixo'], 'baixo:' + a.baixo.tipo), a.baixo.cor, a.baixo.cor2);
  if (a.calcado.tipo !== 'descalco') por(peca(c, ['calcado'], 'calcado:' + a.calcado.tipo), a.calcado.cor, a.calcado.sola);
  if (a.chapeu) por(peca(c, ['chapeu'], 'chapeu:' + a.chapeu.tipo, false), a.chapeu.cor, a.chapeu.cor2);
  if (a.oculos) por(peca(c, ['oculos'], 'oculos:' + a.oculos, false));
  if (a.brinco && !menor) por(peca(c, ['brinco'], 'acc:brinco', false));
  if (a.corrente && !menor) por(peca(c, ['corrente'], 'corrente:' + a.corrente, false));
  if (a.relogio && !menor) por(peca(c, ['relogio'], 'acc:relogio', false));
  if (a.bolsa) por(peca(c, ['bolsa'], 'bolsa:' + a.bolsa.tipo, false), a.bolsa.cor);
  if (a.gravata && !menor) por(peca(c, ['gravata'], 'acc:gravata', false), a.gravata);
  // vestido e saia pras mulheres adultas (o visual antigo não tinha): chance fixa por pessoa, peça pelo estilo dela
  const temRoupaEscolhida = !!(f.roupa && typeof f.roupa === 'object'), presa = (f.acc ?? []).includes('stripes');
  if (o.feminino && M.corpos[corpo].sexo === 'f' && idade >= 18 && !temRoupaEscolhida && !presa && itens.roupa_cima && !itens.uniforme) {
    const x = hash01(sem + '|vestido'), ok = (cat: string[], subst: boolean) => servem(M, subst ? 'roupa_cima' : 'roupa_baixo', corpo, idade).filter(id => cat.includes(M.itens[id].categoria) && !!M.itens[id].substitui?.includes('roupa_baixo') === subst && !(o.evitar?.has(id)));
    const escolher = (ids: string[], chave: string) => { const pref = est && o.estilos ? ids.filter(id => o.estilos![id]?.includes(est)) : []; return escolherEstavel(sem + chave, pref.length ? pref : ids, id => M.itens[id].peso ?? 1); };
    if (x < o.feminino.vestido) { const id = escolher(ok(['vestido', 'jardineira'], true), '|vest'); if (id) { const cor = a.topo.cor; delete itens.roupa_cima; itens.roupa_cima = id; rampas[`${id}:roupa`] = rampaDeCor(cor); } }
    else if (x < o.feminino.vestido + o.feminino.saia) { const id = escolher(ok(['saia'], false), '|saia'); if (id) { itens.roupa_baixo = id; rampas[`${id}:roupa`] = rampaDeCor(a.baixo.cor); } }
  }
  // expediente: no turno, o uniforme da profissão; na folga, sai o uniforme de trabalho que o visual antigo punha
  // (a cadeia não entra aqui: o uniforme prisional vale sempre). Menor de idade não trabalha de uniforme.
  const trab = presa || idade < 18 ? null : o.trabalho?.(f);
  if (trab?.pecas) { for (const id of trab.pecas) if (M.itens[id] && M.itens[id].estado !== 'arquivado' && compativel(M, id, corpo, idade)) itens[M.itens[id].slot] = id; }
  else if (trab?.folga) {
    for (const sl of ['uniforme', 'roupa_cima'] as const) { const id = itens[sl]; if (id && M.itens[id].slot === 'uniforme' && !(M.itens[id].equivale ?? []).includes('topo:listrado')) delete itens[sl]; }
    for (const id of trab.tirar ?? []) { const sl = M.itens[id]?.slot; if (sl && sl !== 'uniforme' && itens[sl] === id) delete itens[sl]; }
    if (!itens.roupa_cima && !itens.uniforme) por(peca(c, ['roupa_cima'], 'topo:camiseta'), a.topo.cor);
  }
  // aliança de quem ganhou do jogador (f.alianca), se não tiver outro anel
  if ((f as { alianca?: unknown }).alianca && idade >= 18 && !itens.anel && M.itens.alianca_ouro && compativel(M, 'alianca_ouro', corpo, idade)) itens.anel = 'alianca_ouro';
  // peças do catálogo novo que a pessoa equipou (f.roupa.v2_<lugar>, de src/game/equipamento.ts ou src/game/roupa-infantil.ts): vão exatamente
  // como escolhidas, com a cor da paleta se a peça é tingível. Na cadeia vale o uniforme.
  const r = f.roupa as Record<string, unknown> | undefined;
  if (r && typeof r === 'object' && !(f.acc ?? []).includes('stripes')) {
    const sx = M.corpos[corpo].sexo === 'f' ? 'fem' : 'masc';
    for (const [k, val] of Object.entries(r)) {
      if (!k.startsWith('v2_') || !val || typeof val !== 'object') continue;
      const e = val as Record<string, string | null>, id = e[M.corpos[corpo].molde] ?? e[sx] ?? e['*']; // peça por molde (infantil), por sexo ou única
      if (!id || !M.itens[id] || M.itens[id].estado === 'arquivado' || !compativel(M, id, corpo, idade)) continue;
      itens[M.itens[id].slot] = id; if (e.cor) rampas[`${id}:roupa`] = rampaDeCor(e.cor);
    }
  }
  // relógio e pulseira no mesmo pulso: a pulseira vai pro pulso direito (espelho técnico do 05A), senão o relógio a cobre
  if (itens.relogio && itens.pulseira && M.itens[itens.pulseira + '_direita'] && compativel(M, itens.pulseira + '_direita', corpo, idade)) itens.pulseira += '_direita';
  return { corpo, idade, expr: a.expr && a.expr !== 'neutro' ? a.expr : undefined, itens, rampas };
}
