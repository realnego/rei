/**
 * Jornal policial do mês ("Plantão da Quebrada", programa inventado). Junta as notícias da cidade e os
 * crimes do mês numa edição com abertura, matérias com selo e comentário do apresentador, e fechamento.
 * Textos e regras em data/jornal_plantao.json. Puro: entra lista de notícias e crimes, sai a edição.
 */
import DADOS from '../../data/jornal_plantao.json';

/** Uma matéria da edição. */
export interface Materia { selo: string; cat: string; manchete: string; comentario: string }
/** Uma edição do programa. */
export interface Edicao { ed: string; abertura: string; materias: Materia[]; fechamento: string; destaque?: string }
/** Um crime do mês, como o jogo guarda (só o que o jornal usa). */
export interface CrimeDoMes { tp: string; k?: number; bairro: string }
/** O que o jornal sabe do jogador neste mês. */
export interface Jogador { nome: string; foragido?: boolean; preso?: boolean; investigado?: boolean }

export const JORNAL = DADOS;
type Rnd = () => number;
const pick = <T>(a: T[], rnd: Rnd): T => a[Math.floor(rnd() * a.length) % a.length];
const CATS = DADOS.categorias.map(c => ({ ...c, rx: new RegExp(c.re, 'i') }));

/** A categoria de uma notícia pelo texto (a primeira que casa). */
export function categoria(texto: string): (typeof CATS)[number] {
  return CATS.find(c => c.rx.test(texto)) || CATS[CATS.length - 1];
}

/** Tira o emoji do começo e põe a primeira letra maiúscula. */
export function limpar(t: string): string {
  const s = t.replace(/<[^>]+>/g, '').replace(/^[\p{Extended_Pictographic}‍️\s]+/u, '').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** Monta a edição do mês. */
export function montarEdicao(ed: string, noticias: string[], crimes: CrimeDoMes[], jogador: Jogador, rnd: Rnd = Math.random): Edicao {
  const ms: Materia[] = []; const vistos = new Set<string>();
  // crimes do mês agrupados por tipo e bairro: viram manchete (o jornal não sabe quem foi)
  const grupos = new Map<string, CrimeDoMes & { n: number }>();
  for (const c of crimes) { const k = `${c.tp}|${c.bairro}`; const g = grupos.get(k); if (g) g.n += c.k || 1; else grupos.set(k, { ...c, n: c.k || 1 }); }
  const CR = DADOS.crimes as Record<string, { cat: string; manchetes: string[] }>;
  for (const g of grupos.values()) {
    const T = CR[g.tp]; if (!T) continue; const C = CATS.find(x => x.id === T.cat) || CATS[CATS.length - 1];
    ms.push({ selo: C.selo, cat: C.id, manchete: pick(T.manchetes, rnd).replace('{n}', String(g.n)).replace('{bairro}', g.bairro), comentario: pick(C.comentarios, rnd) });
  }
  for (const n of noticias) {
    const m = limpar(n); if (!m || vistos.has(m)) continue; vistos.add(m); const C = categoria(m);
    ms.push({ selo: C.selo, cat: C.id, manchete: m, comentario: pick(C.comentarios, rnd) });
  }
  // a ordem do programa: urgente e sangue primeiro
  const ordem = ['policia', 'violencia', 'guerra', 'cadeia', 'economia', 'cidade'];
  ms.sort((a, b) => ordem.indexOf(a.cat) - ordem.indexOf(b.cat));
  const J = DADOS.sobre_o_jogador; const nome = jogador.nome;
  const destaque = jogador.foragido ? J.foragido : jogador.preso ? J.preso : jogador.investigado ? J.investigado : undefined;
  return { ed, abertura: pick(DADOS.aberturas, rnd), materias: ms.slice(0, DADOS.max_materias), fechamento: pick(DADOS.fechamentos, rnd), destaque: destaque?.replace('{nome}', nome) };
}
