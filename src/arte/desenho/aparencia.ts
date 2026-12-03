// Do rosto que o jogo sorteia (mkFace: sexo, pele, cor do cabelo, idade, acessórios) para a
// aparência do desenhista novo. Regra pura e repetível: a mesma pessoa sai sempre igual, e a
// roupa não muda quando ela envelhece. Pesos e cores em data/arte_visual.json.
// Implementa: design/arte/guia-personagens.md.
import V from '../../../data/arte_visual.json';
import PX from '../../../data/arte_pixel.json';
import { sorteio } from './pincel';
import { EXPRESSOES, type Aparencia, type Calcado, type EstiloCabelo, type Expressao, type Idade, type Topo, type Baixo } from './pessoa';

/** O rosto do jogo, como mkFace devolve (todos os campos são opcionais num save antigo). */
export interface RostoDoJogo {
  g?: string; sk?: number; hc?: number; hs?: number; ey?: number; mo?: number; bd?: number; brow?: number;
  old?: boolean; young?: boolean; acc?: string[]; sh?: number; bg?: number; kidA?: number; ageV?: number; art?: string; est?: string; uni?: string;
  /** Expressão do momento e rugas: só mudam o rosto desenhado, não quem a pessoa é. */
  expr?: string;
  [k: string]: unknown;
}

type Pesos = Record<string, number>;
function escolher<T extends string>(rnd: () => number, pesos: Pesos): T {
  const itens = Object.entries(pesos).filter(([, p]) => p > 0);
  let r = rnd() * itens.reduce((s, [, p]) => s + p, 0);
  for (const [k, p] of itens) { r -= p; if (r < 0) return k as T; }
  return itens[itens.length - 1][0] as T;
}
const um = <T>(rnd: () => number, lista: T[]): T => lista[Math.floor(rnd() * lista.length)];
function misturarHex(a: string, b: string, t: number): string {
  const h = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const x = h(a), y = h(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** A idade visual: criança pela idade dela, velho pelo rosto ou pela idade do jogador. */
export function idadeVisual(f: RostoDoJogo): Idade {
  if (f.kidA != null && f.kidA < 15) return 'crianca';
  if (f.old || (f.ageV ?? 0) >= 60) return 'velho';
  if (!f.young && (f.ageV ?? 0) >= 35) return 'adulto';
  return 'jovem';
}

/** A aparência de uma pessoa do jogo no desenhista novo. */
export function aparenciaDe(f: RostoDoJogo): Aparencia {
  const base: RostoDoJogo = { ...f };
  delete base.kidA; delete base.ageV; delete base.art; delete base.roupa; delete base.expr; delete base.est; delete base.cg; delete base.cab; delete base.uni; delete base.alianca;
  const semente = JSON.stringify(base);
  const rnd = sorteio('v4' + semente);
  const sexo = f.g === 'f' ? 'f' : 'm', idade = idadeVisual(f), acc = new Set(f.acc ?? []);
  const sk = Math.max(0, Math.min(PX.SKIN.length - 1, f.sk ?? 2));

  // criança: corpo menor e cabeça proporcionalmente maior
  const k = f.kidA != null && f.kidA < 15 ? f.kidA : null;
  const escalaCorpo = k == null ? 1 : 0.46 + k * 0.037;
  const escalaCabeca = k == null ? 1 : Math.min(1, 0.74 + k * 0.018);

  // cabelo
  // o corte vem da idade de base (sem a idade que passou): quem envelhece continua reconhecível
  const idadeBase = idadeVisual({ ...f, ageV: undefined });
  const tabela = (sexo === 'f' ? V.cabelo_f : V.cabelo_m)[idadeBase] as Pesos;
  const pesos: Pesos = { ...tabela };
  if (sk < V.pele_escura_minima) for (const e of V.estilos_de_pele_escura) if (pesos[e]) pesos[e] = pesos[e] / 4;
  const estilo = escolher<EstiloCabelo>(rnd, pesos);
  let corCabelo = PX.HAIRC[Math.max(0, Math.min(PX.HAIRC.length - 1, f.hc ?? 0))];
  if (idade === 'velho') corCabelo = (f.old ? rnd() : sorteio('v4g' + semente)()) < 0.5 ? V.cabelo_grisalho : V.cabelo_branco;
  else if ((f.ageV ?? 0) >= 40) corCabelo = misturarHex(corCabelo, V.cabelo_grisalho, Math.min(0.8, ((f.ageV ?? 0) - 40) / 24));

  // roupa: os acessórios de profissão mandam
  const corTopo = PX.SHIRT[(f.sh ?? Math.floor(rnd() * PX.SHIRT.length)) % PX.SHIRT.length];
  let topo: { tipo: Topo; cor: string } = {
    tipo: escolher<Topo>(rnd, idade === 'velho' ? V.topo_velho : sexo === 'f' ? V.topo_f : V.topo_m), cor: corTopo,
  };
  let gravata: string | null = null;
  if (acc.has('tie')) { topo = { tipo: 'camisa', cor: um(rnd, V.cores_camisa_social) }; gravata = corTopo; }
  if (acc.has('doc')) topo = { tipo: 'jaleco', cor: V.cor_jaleco };
  if (acc.has('cop')) topo = { tipo: 'farda', cor: V.cor_farda };
  if (acc.has('chef')) topo = { tipo: 'camisa', cor: V.cor_touca };
  if (acc.has('stripes')) topo = { tipo: 'listrado', cor: '#ece8df' };
  if (topo.tipo === 'camisa' && topo.cor === corTopo && rnd() < 0.5) topo.cor = um(rnd, V.cores_camisa_social);

  const formal = acc.has('tie') || acc.has('cop') || acc.has('doc');
  let baixo: { tipo: Baixo; cor: string } = {
    tipo: formal ? 'calca' : escolher<Baixo>(rnd, idade === 'velho' ? V.baixo_velho : sexo === 'f' ? V.baixo_f : V.baixo_m),
    cor: um(rnd, V.cores_calca),
  };
  if (acc.has('cop')) baixo = { tipo: 'calca', cor: '#22283a' };
  if (acc.has('stripes')) baixo = { tipo: 'calca', cor: '#b8a98c' };

  let tipoCalcado = escolher<Calcado>(rnd, V.calcado);
  if (formal) tipoCalcado = acc.has('cop') ? 'coturno' : 'tenis';
  if (baixo.tipo === 'bermuda' && rnd() < 0.5) tipoCalcado = 'chinelo';
  const calcado = tipoCalcado === 'chinelo'
    ? { tipo: tipoCalcado, cor: um(rnd, V.cores_chinelo), sola: '#eeeae2' }
    : tipoCalcado === 'coturno'
      ? { tipo: tipoCalcado, cor: '#18171b', sola: V.cor_sola_coturno }
      : { tipo: tipoCalcado, cor: formal ? '#1b1b20' : um(rnd, V.cores_tenis), sola: V.cor_sola_tenis };

  // chapéu e acessórios
  let chapeu: Aparencia['chapeu'] = null;
  if (acc.has('cap')) chapeu = { tipo: 'bone', cor: um(rnd, V.cores_bone) };
  if (acc.has('bandana')) chapeu = { tipo: 'bandana', cor: corTopo };
  if (acc.has('copcap')) chapeu = { tipo: 'quepe', cor: V.cor_quepe };
  if (acc.has('hardhat')) chapeu = { tipo: 'capacete', cor: V.cor_capacete };
  if (acc.has('chef')) chapeu = { tipo: 'touca', cor: V.cor_touca };

  const olhoClaro = sk <= 1 && rnd() < V.chance_olho_claro;
  // a cor do olho é a de sempre: quando a roupa muda com a idade, o sorteio anda diferente, então vem da idade de base
  const olhosBase = idade !== idadeBase && f.kidA == null ? aparenciaDe({ ...f, ageV: undefined, roupa: undefined, expr: undefined }).olhos : null;
  const a: Aparencia = {
    sexo, idade, escalaCorpo, escalaCabeca,
    pele: PX.SKIN[sk],
    olhos: olhosBase ?? (olhoClaro ? um(rnd, PX.IRIS.slice(3)) : um(rnd, PX.IRIS.slice(0, 3))),
    cabelo: { estilo, cor: corCabelo },
    barba: sexo === 'm' && idade !== 'crianca' ? Math.max(0, Math.min(3, f.bd ?? 0)) : 0,
    topo, baixo, calcado, chapeu,
    oculos: acc.has('shades') ? 'escuro' : acc.has('glasses') ? 'grau' : null,
    brinco: acc.has('earring'),
    corrente: acc.has('chain') ? (rnd() < V.chance_corrente_ouro ? 'ouro' : 'prata') : null,
    gravata,
    cicatriz: acc.has('scar'),
    barriga: idade === 'velho' ? rnd() < V.chance_barriga_velho : idade === 'adulto' && sexo === 'm' ? rnd() < V.chance_barriga_adulto : false,
    boca: Math.max(0, Math.min(3, f.mo ?? 0)),
    piscando: false,
    semente,
    expr: (EXPRESSOES as readonly string[]).includes(f.expr ?? '') ? f.expr as Expressao : undefined,
    rugas: idade === 'velho' ? 3 : (f.ageV ?? 0) >= 55 ? 2 : (f.ageV ?? 0) >= 45 ? 1 : 0,
  };
  // na cadeia vale o uniforme: a roupa do jogador fica guardada
  return f.roupa && typeof f.roupa === 'object' && !acc.has('stripes') ? vestida(a, f.roupa as Roupa, acc) : a;
}

/** A roupa que o jogador escolheu (src/game/equipamento.ts → visualDe): manda em tudo o que veste. */
type Roupa = Partial<Pick<Aparencia, 'topo' | 'jaqueta' | 'baixo' | 'calcado' | 'chapeu' | 'oculos' | 'corrente' | 'espessura' | 'pingente' | 'relogio' | 'anel' | 'bolsa'>>;
function vestida(a: Aparencia, r: Roupa, acc: Set<string>): Aparencia {
  return {
    ...a,
    topo: r.topo ?? { tipo: 'nenhum', cor: a.pele },
    jaqueta: r.jaqueta ?? null,
    gravata: null,
    baixo: r.baixo ?? { tipo: 'bermuda', cor: '#2a2a30' },
    calcado: r.calcado ?? { tipo: 'descalco', cor: a.pele, sola: a.pele },
    chapeu: r.chapeu ?? null,
    oculos: r.oculos ?? (acc.has('glasses') ? 'grau' : null),
    corrente: r.corrente ?? null,
    espessura: r.espessura,
    pingente: !!r.pingente,
    relogio: r.relogio ?? null,
    anel: r.anel ?? null,
    bolsa: r.bolsa ?? null,
  };
}
