/**
 * Painel do jogador (lote 05, parte 3): preferências do cabeçalho e dos atalhos, a central de acontecimentos
 * (por categoria e prioridade, sem repetir e com "visto" que dura até a virada do mês), as pendências que o jogo
 * lembra antes de passar o mês e o resumo da virada. Puro: quem chama monta os itens a partir do save.
 * Regras e textos fixos em data/painel.json.
 */
import D from '../../data/painel.json';

export const PAINEL = D;
export type Categoria = keyof typeof D.categorias;
export type ModoHud = 'c' | 'e' | 'm';
export type CampoHud = keyof typeof D.hud.campos;
export type Atalho = keyof typeof D.atalhos;

/** Um acontecimento pendente. `k` é a chave estável (a mesma pendência gera sempre a mesma chave). */
export interface Item { k: string; cat: Categoria; t: string; ir: string; ic?: string; pri?: number; d?: string }
/** Um grupo da central: a categoria com seus itens, na ordem de prioridade. */
export interface Grupo { cat: Categoria; n: string; ic: string; pri: number; itens: Item[] }
/** Preferências do painel guardadas em s.ui. */
export interface UiPainel { hud?: string; hudPref?: string; campos?: string[]; atalhos?: string[]; vistos?: Record<string, number>; semResumo?: boolean; semAvisoMes?: boolean; rec?: Record<string, 1> }

const CATS = D.categorias as Record<string, { n: string; ic: string; pri: number }>;
const priDe = (i: Item) => i.pri ?? CATS[i.cat]?.pri ?? 0;

/** Arruma as preferências de saves antigos (sem apagar nada que o jogador escolheu e ainda vale). */
export function normalizarUi(ui: UiPainel): UiPainel {
  const modos = Object.keys(D.hud.modos);
  if (!modos.includes(ui.hud ?? '')) ui.hud = D.hud.padrao;
  if (!['c', 'm'].includes(ui.hudPref ?? '')) ui.hudPref = ui.hud === 'm' ? 'm' : 'c';
  const C = Object.keys(D.hud.campos), A = Object.keys(D.atalhos);
  const campos = (Array.isArray(ui.campos) ? ui.campos : D.hud.campos_padrao).filter((x, i, a) => C.includes(x) && a.indexOf(x) === i).slice(0, D.hud.max_campos);
  ui.campos = campos.length ? campos : [...D.hud.campos_padrao];
  ui.atalhos = (Array.isArray(ui.atalhos) ? ui.atalhos : D.atalhos_padrao).filter((x, i, a) => A.includes(x) && a.indexOf(x) === i).slice(0, D.max_atalhos);
  if (!ui.vistos || typeof ui.vistos !== 'object') ui.vistos = {};
  return ui;
}

/** Liga ou desliga um item de uma lista com teto (campos do cabeçalho, atalhos). Devolve a lista nova. */
export function alternar(lista: string[], id: string, max: number): string[] {
  if (lista.includes(id)) return lista.length > 1 ? lista.filter(x => x !== id) : lista;
  return lista.length >= max ? lista : [...lista, id];
}

/** "Visto" vale até o mês virar: some da contagem agora e volta no mês seguinte se ainda estiver pendente. */
export const visto = (vistos: Record<string, number> | undefined, k: string, mes: number) => !!vistos && vistos[k] === mes;

/** Esquece marcas de "visto" de meses passados (o save não cresce). */
export function limparVistos(vistos: Record<string, number>, mes: number): Record<string, number> {
  for (const k of Object.keys(vistos)) if (vistos[k] !== mes) delete vistos[k];
  return vistos;
}

/**
 * Monta a central: tira repetidos (mesma chave fica com a maior prioridade), separa os vistos neste mês,
 * agrupa por categoria e ordena por prioridade (categoria e item). Cada categoria mostra no máximo
 * `max_por_categoria`; o resto vira "e mais N".
 */
export function montarCentral(itens: Item[], vistos: Record<string, number> | undefined, mes: number): { grupos: Grupo[]; vistos: Item[]; novos: number; resto: Record<string, number> } {
  const uni = new Map<string, Item>();
  for (const i of itens) { if (!CATS[i.cat]) continue; const ja = uni.get(i.k); if (!ja || priDe(i) > priDe(ja)) uni.set(i.k, i); }
  const L = [...uni.values()], vis = L.filter(i => visto(vistos, i.k, mes)), abertos = L.filter(i => !visto(vistos, i.k, mes));
  const porCat = new Map<Categoria, Item[]>();
  for (const i of abertos) porCat.set(i.cat, [...(porCat.get(i.cat) ?? []), i]);
  const resto: Record<string, number> = {};
  const grupos = [...porCat.entries()].map(([cat, its]) => {
    its.sort((a, b) => priDe(b) - priDe(a));
    if (its.length > D.max_por_categoria) resto[cat] = its.length - D.max_por_categoria;
    return { cat, n: CATS[cat].n, ic: CATS[cat].ic, pri: Math.max(...its.map(priDe)), itens: its.slice(0, D.max_por_categoria) };
  }).sort((a, b) => b.pri - a.pri || CATS[b.cat].pri - CATS[a.cat].pri);
  return { grupos, vistos: vis, novos: abertos.length, resto };
}

/** O que o jogo lembra antes de virar o mês: pendências importantes ainda abertas (vistas também contam). */
export function pendenciasImportantes(itens: Item[]): Item[] {
  const uni = new Map<string, Item>();
  for (const i of itens) if (priDe(i) >= D.avisa_antes_pri && !uni.has(i.k)) uni.set(i.k, i);
  return [...uni.values()].sort((a, b) => priDe(b) - priDe(a));
}

/** Foto do mês pra comparar na virada. */
export interface FotoMes {
  m: number; liquido: number; renda: number; custo: number; health: number; happy: number; rep: number; heat: number; inv: number;
  familia: string[]; mortos: string[]; trampo: string; nivel: number; contatos: string[]; marcos: number;
}
/** Uma linha do resumo. `tom` diz se foi bom, ruim ou neutro (o texto não depende só da cor). */
export interface LinhaResumo { ic: string; t: string; tom: 'bom' | 'ruim' | 'neutro' }
/** O resumo da virada do mês. */
export interface Resumo { dinheiro: { entrou: number; saiu: number; saldo: number }; atributos: { k: string; n: string; ic: string; d: number }[]; linhas: LinhaResumo[]; importante: boolean }

const ATR: [keyof FotoMes, string, string, 1 | -1][] = [['health', 'Saúde', 'heart', 1], ['happy', 'Humor', 'smile', 1], ['rep', 'Respeito', 'star', 1], ['heat', 'Óleo', 'flame', -1], ['inv', 'Investigação', 'siren', -1]];

/**
 * Compara a foto de antes com a de depois. Dinheiro: "entrou" é a renda do mês (trampo, negócios, bocas) e "saiu"
 * o custo de vida; o saldo é a variação real do dinheiro líquido (bolso, conta e aplicações).
 * `eventos` são os marcos e acontecimentos importantes registrados no mês.
 */
export function resumoDoMes(a: FotoMes, b: FotoMes, eventos: string[] = []): Resumo {
  const atributos = ATR.map(([k, n, ic]) => ({ k: String(k), n, ic, d: Math.round((b[k] as number) - (a[k] as number)) })).filter(x => x.d !== 0);
  const linhas: LinhaResumo[] = [];
  for (const x of b.familia) if (!a.familia.includes(x)) linhas.push({ ic: 'familia', t: `Chegou na família: ${x}`, tom: 'bom' });
  for (const x of b.mortos) if (!a.mortos.includes(x)) linhas.push({ ic: 'igreja', t: `Se foi: ${x}`, tom: 'ruim' });
  if (a.trampo !== b.trampo) linhas.push(b.trampo ? { ic: 'brief', t: a.trampo ? `Trampo novo: ${b.trampo}` : `Começou a trabalhar: ${b.trampo}`, tom: 'bom' } : { ic: 'brief', t: `Saiu do trampo (${a.trampo})`, tom: 'ruim' });
  else if (b.trampo && b.nivel > a.nivel) linhas.push({ ic: 'brief', t: `Subiu no trampo: ${b.trampo}`, tom: 'bom' });
  const novos = b.contatos.filter(x => !a.contatos.includes(x));
  if (novos.length) linhas.push({ ic: 'amizade', t: `Gente nova na tua vida: ${novos.slice(0, 3).join(', ')}${novos.length > 3 ? ` e mais ${novos.length - 3}` : ''}`, tom: 'bom' });
  for (const e of eventos) linhas.push({ ic: 'star', t: e, tom: 'neutro' });
  const importante = linhas.length >= D.resumo.segura_ate_tocar_com || eventos.length > 0;
  return { dinheiro: { entrou: Math.max(0, Math.round(b.renda)), saiu: Math.max(0, Math.round(b.custo)), saldo: Math.round(b.liquido - a.liquido) }, atributos, linhas: linhas.slice(0, D.resumo.max_linhas), importante };
}

/** Chave estável de uma seção recolhível (aba + título, sem números que mudam todo mês). */
export const chaveSecao = (aba: string, titulo: string) => `${aba}|${titulo.replace(/[\d.,]+/g, '#').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40)}`;
