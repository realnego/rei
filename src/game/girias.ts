// Gírias do Recife: o glossário que os NPCs (conversa pelo Claude) recebem e as frases prontas do
// jogo. As frases giram em ordem, sem sorteio, para não mexer na sorte do jogo.
// Os textos estão em data/girias.json; uma gíria sem significado (null) fica de fora até ter um.
import G from '../../data/girias.json';

export const GLOSSARIO: Record<string, string | null> = G.glossario;

/** O trecho do roteiro da conversa que ensina as gírias: só as que têm significado. */
export function glossarioParaRoteiro(glossario: Record<string, string | null> = GLOSSARIO): string {
  const itens = Object.entries(glossario).filter(([, v]) => v).map(([k, v]) => `${k} = ${v}`);
  return itens.length ? `Gírias do Recife que tu usa quando combinar, sem forçar: ${itens.join('; ')}.` : '';
}

const voltas = new Map<string, number>();
/** A próxima frase de uma lista, em rodízio (a mesma lista nunca repete duas vezes seguidas). */
export function proxima(lista: string[], chave: string): string {
  const i = voltas.get(chave) ?? 0;
  voltas.set(chave, i + 1);
  return lista[i % lista.length];
}

/** O aviso de quem tentou pagar sem dinheiro. */
export const liso = (): string => proxima(G.sem_grana, 'sem_grana');

/** O que se ouve quando a roupa fica chique e no óleo ao mesmo tempo (andar na escama). */
export const escama = (): string => proxima(G.na_escama, 'na_escama');
