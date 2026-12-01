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
/** Idade em anos que o visual representa. */
export function idadeDe(f: RostoDoJogo, a: Aparencia): number {
  if (f.kidA != null && f.kidA < 15) return Math.max(0, Math.round(f.kidA));
  if (f.ageV != null) return Math.round(f.ageV);
  return a.idade === 'velho' ? 68 : a.idade === 'adulto' ? 42 : 22;
}

/** Os itens do slot que servem nesse corpo e idade. */
function servem(M: Manifesto, slot: string, corpo: string, idade: number): string[] {
  return Object.keys(M.itens).filter(id => M.itens[id].slot === slot && M.itens[id].estado !== 'arquivado' && compativel(M, id, corpo, idade)).sort();
}
/** Escolhe a peça que representa o valor antigo; sem equivalente, cai em qualquer peça do slot (ou em nada). */
function peca(M: Manifesto, sem: string, slots: string[], tag: string | null, corpo: string, idade: number, qualquer = true): [string, string] | null {
  for (const slot of slots) {
    const ok = servem(M, slot, corpo, idade); if (!ok.length) continue;
    const eq = tag ? ok.filter(id => (M.itens[id].equivale ?? []).includes(tag)) : [];
    const ids = eq.length ? eq : (qualquer && slot === slots[slots.length - 1] ? ok.filter(id => !(M.itens[id].equivale ?? []).some(e => e.startsWith('uniforme') || e.startsWith('acc:'))) : []);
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
export function visualDe(M: Manifesto, f: RostoDoJogo): Visual | null {
  const a = aparenciaDe(f), sem = a.semente, idade = idadeDe(f, a);
  const corpo = corpoPara(M, a.sexo, idade, sem, a.barriga ? 'gordo' : null);
  if (!corpo) return null;
  const itens: Record<string, string> = {}, rampas: Record<string, string[]> = {};
  const pele = M.rampas.pele as string[][] | undefined, sk = Math.max(0, Math.min(5, (f.sk as number) ?? 2));
  rampas.pele = pele?.[sk] ?? rampaDeCor(a.pele);
  rampas.cabelo = rampaDeCor(a.cabelo.cor); rampas.olhos = rampaDeCor(a.olhos);
  if (M.rampas.metal_ouro) rampas.ouro = M.rampas.metal_ouro as string[];
  if (M.rampas.metal_prata) rampas.prata = M.rampas.metal_prata as string[];
  const por = (r: [string, string] | null, cor?: string, cor2?: string) => { if (!r) return; itens[r[0]] = r[1]; if (cor) rampas[`${r[1]}:roupa`] = rampaDeCor(cor); if (cor2) rampas[`${r[1]}:roupa2`] = rampaDeCor(cor2); };
  // rosto (genética)
  for (const [slot, ind] of [['cabeca', f.sh], ['olhos', f.ey], ['sobrancelha', f.brow], ['nariz', undefined], ['boca', f.mo]] as [string, number | undefined][]) {
    const id = pecaGenetica(M, slot, corpo, idade, slot === 'cabeca' ? undefined : ind, sem); if (id) itens[slot] = id;
  }
  if (a.cabelo.estilo !== 'careca') por(peca(M, sem, ['cabelo'], 'cabelo:' + a.cabelo.estilo, corpo, idade));
  if (a.barba > 0) por(peca(M, sem, ['barba'], 'barba:' + BARBA[a.barba], corpo, idade));
  if (a.rugas) por(peca(M, sem, ['idade_rosto'], 'rugas:' + a.rugas, corpo, idade, false));
  if (a.cicatriz) por(peca(M, sem, ['marca'], 'rosto:cicatriz', corpo, idade, false));
  // roupa (a do visual antigo, que já inclui o que a pessoa equipou e os uniformes)
  if (a.topo.tipo !== 'nenhum') por(peca(M, sem, ['uniforme', 'roupa_cima'], 'topo:' + a.topo.tipo, corpo, idade), a.topo.cor, a.topo.cor2);
  if (a.jaqueta) por(peca(M, sem, ['jaqueta'], 'jaqueta:' + a.jaqueta.tipo, corpo, idade), a.jaqueta.cor, a.jaqueta.cor2);
  por(peca(M, sem, ['roupa_baixo'], 'baixo:' + a.baixo.tipo, corpo, idade), a.baixo.cor, a.baixo.cor2);
  if (a.calcado.tipo !== 'descalco') por(peca(M, sem, ['calcado'], 'calcado:' + a.calcado.tipo, corpo, idade), a.calcado.cor, a.calcado.sola);
  if (a.chapeu) por(peca(M, sem, ['chapeu'], 'chapeu:' + a.chapeu.tipo, corpo, idade, false), a.chapeu.cor, a.chapeu.cor2);
  if (a.oculos) por(peca(M, sem, ['oculos'], 'oculos:' + a.oculos, corpo, idade, false));
  if (a.brinco) por(peca(M, sem, ['brinco'], 'acc:brinco', corpo, idade, false));
  if (a.corrente) por(peca(M, sem, ['corrente'], 'corrente:' + a.corrente, corpo, idade, false));
  if (a.relogio) por(peca(M, sem, ['relogio'], 'acc:relogio', corpo, idade, false));
  if (a.bolsa) por(peca(M, sem, ['bolsa'], 'bolsa:' + a.bolsa.tipo, corpo, idade, false), a.bolsa.cor);
  if (a.gravata) por(peca(M, sem, ['gravata'], 'acc:gravata', corpo, idade, false), a.gravata);
  return { corpo, idade, expr: a.expr && a.expr !== 'neutro' ? a.expr : undefined, itens, rampas };
}
