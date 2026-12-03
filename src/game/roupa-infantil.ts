/**
 * Guarda-roupa dos filhos (lote 04C): o que cada criança tem, a roupa de cada ocasião (escola com farda,
 * brincar, esporte, passeio, casa), clima do mês, preferência sem obrigação, condição da família e
 * crescimento (a mesma peça troca de molde sozinha; sem arte pro molde novo, fica a roupa-base do corpo).
 * Só peças infantis: nada de maquiagem, joia ou roupa de adulto. Regras puras; dados em data/roupas_infantis.json.
 */
import D from '../../data/roupas_infantis.json';

export type Tipo = 'cima' | 'baixo' | 'inteira' | 'pes';
export type Ocasiao = 'escola' | 'brincar' | 'esporte' | 'passeio' | 'casa';
export interface PecaInfantil { id: string; nome: string; tipo: Tipo; v2: Record<string, string>; preco: number; tintavel?: boolean; farda?: boolean; pref?: 'm' | 'f'; ocasioes: Ocasiao[]; clima: string[]; bloqueado?: boolean }
/** O que a criança tem (fica no save do filho). */
export interface RoupaFilho { tem: string[]; cores: Record<string, string> }
const R = D as unknown as { itens: PecaInfantil[]; ocasioes: Record<Ocasiao, string>; pref_outro: number; ferias_meses: number[]; idade_escola: number; kits: { niveis: [number, string][]; farda: string[] } & Record<string, string[] | [number, string][]> };
/** As peças liberadas (as bloqueadas esperam correção de arte). */
export const PECAS_INFANTIS = R.itens.filter(i => !i.bloqueado), OCASIOES = R.ocasioes;
export const pecaInfantil = (id: string) => R.itens.find(i => i.id === id);
const h = (t: string) => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };

/** O que a criança já tem ao aparecer: mais peças quanto melhor a condição da família; farda se já tem idade de escola. */
export function kitInicial(patrimonio: number, idade: number, sem: string, paleta: string[]): RoupaFilho {
  const nivel = [...R.kits.niveis].reverse().find(([min]) => patrimonio >= min)?.[1] ?? 'basico';
  const tem = [...(R.kits[nivel] as string[]), ...(idade >= R.idade_escola ? R.kits.farda : [])].filter(id => !pecaInfantil(id)?.bloqueado);
  const cores: Record<string, string> = {};
  for (const id of tem) if (pecaInfantil(id)?.tintavel) cores[id] = paleta[Math.floor(h(sem + '|' + id) * paleta.length)];
  return { tem: [...new Set(tem)], cores };
}
/** Em que ocasião a criança está agora: escola (dia letivo, manhã/tarde, idade de escola), casa (noite), ou brincar/esporte/passeio. */
export function ocasiaoAgora(c: { idade: number; mes: number; periodo: string; estuda: boolean; esporte?: boolean; sem: string }): Ocasiao {
  if (['noite', 'madrugada'].includes(c.periodo)) return 'casa';
  const ferias = R.ferias_meses.includes(((c.mes % 12) + 12) % 12);
  if (!ferias && c.estuda && c.idade >= R.idade_escola && ['manha', 'tarde'].includes(c.periodo)) return 'escola';
  const x = h(c.sem + '|oc|' + c.mes);
  if (c.esporte && x < 0.4) return 'esporte';
  return x < 0.6 ? 'brincar' : 'passeio';
}
/**
 * A roupa da ocasião com o que a criança tem: peças daquela ocasião e do clima, preferência pelo público
 * (só pesa), variedade mês a mês. Na escola vai de farda (bermuda ou saia); sem farda, vai com a roupa comum.
 */
export function roupaDaOcasiao(g: RoupaFilho, oc: Ocasiao, clima: string, sexo: 'm' | 'f', sem: string): Partial<Record<Tipo, string>> {
  const tem = g.tem.map(pecaInfantil).filter((i): i is PecaInfantil => !!i && !i.bloqueado), chuva = clima === 'chuva' || clima === 'temporal' ? 'chuva' : 'calor';
  const pega = (tipos: Tipo[], filtro: (i: PecaInfantil) => boolean): PecaInfantil | undefined => {
    const ok = tem.filter(i => tipos.includes(i.tipo) && filtro(i)); if (!ok.length) return undefined;
    const p = ok.map(i => (!i.pref || i.pref === sexo ? 1 : R.pref_outro)), tot = p.reduce((a, b) => a + b, 0); let x = h(sem + '|' + oc + '|' + tipos.join()) * tot;
    for (let k = 0; k < ok.length; k++) { x -= p[k]; if (x < 0) return ok[k]; } return ok[ok.length - 1];
  };
  const out: Partial<Record<Tipo, string>> = {};
  if (oc === 'escola') {
    const c = pega(['cima'], i => !!i.farda), b = pega(['baixo'], i => !!i.farda);
    if (c && b) { out.cima = c.id; out.baixo = b.id; const p = pega(['pes'], i => i.ocasioes.includes('escola')); if (p) out.pes = p.id; return out; }
    oc = 'passeio';
  }
  const normal = (i: PecaInfantil) => !i.farda && i.ocasioes.includes(oc) && i.clima.includes(chuva);
  const solta = (i: PecaInfantil) => !i.farda && i.ocasioes.includes(oc);
  const cima = pega(['cima', 'inteira'], normal) ?? pega(['cima', 'inteira'], solta);
  if (cima) out[cima.tipo === 'inteira' ? 'inteira' : 'cima'] = cima.id;
  if (!out.inteira) { const b = pega(['baixo'], normal) ?? pega(['baixo'], solta); if (b) out.baixo = b.id; }
  const p = pega(['pes'], normal) ?? pega(['pes'], solta); if (p) out.pes = p.id;
  return out;
}
/** O que o motor de personagens desenha (mesmas chaves v2_ das roupas de adulto, por lugar do motor). */
export function visualInfantil(g: RoupaFilho, r: Partial<Record<Tipo, string>>): Record<string, unknown> {
  const lugar: Record<Tipo, string> = { cima: 'camisa', inteira: 'camisa', baixo: 'calca', pes: 'tenis' }, v: Record<string, unknown> = {};
  for (const [t, id] of Object.entries(r) as [Tipo, string][]) { const i = pecaInfantil(id); if (!i) continue; v['v2_' + lugar[t]] = { ...i.v2, cor: i.tintavel ? (g.cores[id] ?? null) : null }; }
  return v;
}
/** Compra uma peça pro filho (sem duplicar). */
export function comprarInfantil(g: RoupaFilho, id: string, cor?: string): RoupaFilho {
  const i = pecaInfantil(id); if (!i || i.bloqueado || g.tem.includes(id)) return g;
  return { tem: [...g.tem, id], cores: cor && i.tintavel ? { ...g.cores, [id]: cor } : g.cores };
}
