/**
 * Regras (puras) de qual cenário, período e clima mostrar. O desenho fica em src/ui/cenas.ts.
 * Catálogo e mapeamentos em data/cenas.json.
 * Design: prompt "Visual 2.0", partes 6, 7, 10, 15, 21, 22 e 24.
 */
import C from '../../data/cenas.json';

type Rnd = () => number;
export const CENAS = C;
export type Periodo = 'amanhecer' | 'manha' | 'tarde' | 'por_do_sol' | 'noite' | 'madrugada';
export type Clima = 'limpo' | 'nublado' | 'chuva' | 'temporal';
export type Festa = 'carnaval' | 'sao_joao' | 'natal' | null;
/** Tudo o que o desenhista precisa. */
export interface Ambiente { id: string; periodo: Periodo; clima: Clima; festa: Festa; frio?: boolean }

export const existe = (id: string) => id in C.cenas;
/** Período sorteado uma vez por mês (o mesmo enquanto o mês não vira). */
export function periodoDoMes(rnd: Rnd): Periodo { const T = C.periodos as [Periodo, number][]; let r = rnd() * T.reduce((a, [, w]) => a + w, 0); for (const [p, w] of T) { r -= w; if (r < 0) return p; } return 'tarde'; }
/** Clima pelo calendário pernambucano (texto do mês) e por coletivos de enchente no bairro. */
export function climaDe(textoClima: string, enchente = false, rnd: Rnd = Math.random): Clima {
  if (enchente) return 'temporal'; const t = textoClima.toLowerCase();
  if (/chuva forte/.test(t)) return rnd() < 0.5 ? 'temporal' : 'chuva'; if (/chuva/.test(t)) return rnd() < 0.6 ? 'chuva' : 'nublado'; if (/vento|nubl/.test(t)) return 'nublado'; return 'limpo';
}
/** Festa do mês (0 = janeiro). */
export const festaDoMes = (mes: number): Festa => ((C.festas as Record<string, string>)[String(((mes % 12) + 12) % 12)] as Festa) || null;
/** Casa pelo nível de moradia do jogo (0 = quarto alugado). */
export const cenaDaCasa = (nivel: number) => C.casa_por_moradia[Math.max(0, Math.min(C.casa_por_moradia.length - 1, nivel))];
/** Onde o protagonista tá agora: cadeia, trabalho, casa ou a rua do bairro. */
export function cenaDoProtagonista(o: { preso: boolean; trampo?: string | null; emCasa: boolean; nivelCasa: number; bairro: number; noite: boolean }): string {
  if (o.preso) return 'cela';
  if (o.trampo && !o.noite) { const c = (C.trabalho as Record<string, string>)[o.trampo]; if (c) return c; }
  if (o.emCasa) return cenaDaCasa(o.nivelCasa);
  return (C.bairro_ext as Record<string, string>)[String(o.bairro)] || 'rua';
}
/** Cenário de um acontecimento pelo título/texto (null = janela compacta). */
export function cenaDoEvento(texto: string): string | null {
  for (const [re, id] of C.evento as [string, string][]) if (new RegExp(re, 'i').test(texto)) return id;
  return null;
}
/** É um marco da vida (merece apresentação própria)? */
export function marcoDe(texto: string): string | null {
  const t = texto.toLowerCase();
  const M: [RegExp, string][] = [[/casamento|casou com|casaram/, 'casamento'], [/formatura|se formou|colação/, 'formatura'], [/nasceu|nascimento|virou avô/, 'nascimento'], [/se separ|terminaram|divórcio|quer terminar/, 'separacao'],
    [/tu foi preso|algemado|condenad|sentença/, 'prisao'], [/liberdade|portão abriu|a rua$/, 'liberdade'], [/aposentou|aposentadoria/, 'aposentadoria'], [/faleceu|velório/, 'falecimento'], [/nova geração|bastão passou/, 'protagonista']];
  for (const [re, k] of M) if (re.test(t)) return k; return null;
}
/** Cenário da conversa pelo parentesco. */
export const cenaDaConversa = (rel: string) => (C.conversa as Record<string, string>)[rel] || (/(irm|prim|sobrinh|cunhad)/.test(rel) ? 'sala' : 'rua');
