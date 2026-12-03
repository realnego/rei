/**
 * Agenda do celular (lote 07): uma fonte só de compromissos com data, separada da central de acontecimentos.
 * O jogo anda por mês, então cada compromisso cai num mês absoluto e num período do dia.
 * O jogo monta a lista de compromissos (aniversários, festas, prazos); aqui só ordena, agrupa e cuida dos lembretes.
 * Lembrete é guardado pela ocorrência (`id`) e entra na central com a mesma chave do aviso normal: nunca chega em dobro.
 */
import D from '../../data/agenda.json';

/** Configuração da agenda (dados). */
export const AGENDA = D;
export type Tipo = keyof typeof D.tipos;
export type Periodo = keyof typeof D.periodos;
/** Um compromisso com data. `k` é a chave do aviso na central (a mesma do mês em que acontece). */
export interface Compromisso { k: string; m: number; tipo: Tipo; t: string; per?: Periodo; ir?: string; ic?: string }
/** Compromisso já pronto pra tela: com id da ocorrência, período e ícone resolvidos. */
export interface Item extends Compromisso { id: string; per: Periodo; ic: string; pri: number }
/** O que vai no save: lembretes por ocorrência (id -> antecedência em meses). */
export interface AgendaSave { lem: Record<string, number> }

/** Id estável de uma ocorrência: a chave e o mês. */
export const idDe = (c: Pick<Compromisso, 'k' | 'm'>) => `${c.k}@${c.m}`;
/** Próximo mês (>= mes) em que cai uma data que se repete todo ano (mês do ano 0–11). */
export function proximaVez(mes: number, mesDoAno: number): number { const a = ((mesDoAno % 12) + 12) % 12, b = ((mes % 12) + 12) % 12; return mes + ((a - b + 12) % 12); }

/** Ordena e completa os compromissos dentro do horizonte; tira repetidos (mesma ocorrência) e o que já passou. */
export function montarAgenda(L: Compromisso[], mes: number, horizonte = D.horizonte): Item[] {
  const uni = new Map<string, Item>();
  for (const c of L) {
    if (!(c.m >= mes && c.m < mes + horizonte) || !D.tipos[c.tipo]) continue;
    const T = D.tipos[c.tipo]; const it: Item = { ...c, id: idDe(c), per: c.per ?? T.per as Periodo, ic: c.ic ?? T.ic, pri: T.pri };
    if (!uni.has(it.id)) uni.set(it.id, it);
  }
  return [...uni.values()].sort((a, b) => a.m - b.m || b.pri - a.pri || a.t.localeCompare(b.t));
}
/** Agrupa por mês (na ordem). */
export function porMes(L: Item[]): { m: number; itens: Item[] }[] {
  const g = new Map<number, Item[]>(); for (const i of L) { if (!g.has(i.m)) g.set(i.m, []); g.get(i.m)!.push(i); }
  return [...g.entries()].map(([m, itens]) => ({ m, itens }));
}
/** Os 12 meses do calendário a partir do mês atual, com quantos compromissos cada um tem. */
export function calendarioMeses(L: Item[], mes: number, n = 12): { m: number; n: number; ics: string[] }[] {
  return Array.from({ length: n }, (_, i) => { const it = L.filter(x => x.m === mes + i); return { m: mes + i, n: it.length, ics: [...new Set(it.map(x => x.ic))].slice(0, 3) }; });
}

/** Save novo ou antigo vira agenda válida. */
export const ajustarAgenda = (a?: Partial<AgendaSave> | null): AgendaSave => ({ lem: a && a.lem && typeof a.lem === 'object' ? a.lem : {} });
/** Liga, troca a antecedência ou desliga o lembrete de uma ocorrência. `ant` null desliga. */
export function lembrar(a: AgendaSave, it: Pick<Item, 'id'>, ant: number | null): void {
  if (ant == null || !D.lembrete.opcoes.includes(ant)) delete a.lem[it.id]; else a.lem[it.id] = ant;
}
/** Tira lembretes de ocorrências que já passaram (o save não cresce). */
export function podarLembretes(a: AgendaSave, mes: number): void { for (const id of Object.keys(a.lem)) { const m = Number(id.slice(id.lastIndexOf('@') + 1)); if (!(m >= mes)) delete a.lem[id]; } }

/** Aviso que a agenda manda pra central (mesmo formato dos itens dela). */
export interface Aviso { k: string; cat: 'compromissos'; t: string; ir?: string; ic: string; pri: number }
/**
 * Lembretes que vencem neste mês, prontos pra central. No mês do compromisso o aviso usa a mesma chave `k` do aviso
 * normal (a central guarda um por chave, então não duplica); um mês antes usa `lem_<id>`. Se a central já tem
 * aquela chave, nada é mandado.
 */
export function avisosDoMes(a: AgendaSave, L: Item[], mes: number, jaNaCentral: Set<string>): Aviso[] {
  const out: Aviso[] = [];
  for (const it of L) {
    const ant = a.lem[it.id]; if (ant == null || it.m - ant !== mes) continue;
    const k = ant === 0 ? it.k : `lem_${it.id}`; if (jaNaCentral.has(k) || out.some(x => x.k === k)) continue;
    out.push({ k, cat: 'compromissos', t: ant === 0 ? `Lembrete: ${it.t}` : `Mês que vem: ${it.t}`, ir: it.ir, ic: it.ic, pri: Math.max(it.pri, D.lembrete.pri) });
  }
  return out;
}
