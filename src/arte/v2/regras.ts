/**
 * Motor de personagens v2 — regras puras: o formato do manifesto, que corpo usar, que peça serve em
 * que corpo, onde cada peça fica (âncoras), e o plano de composição (camadas, tinta, máscaras).
 * Não desenha nada: o desenho é de src/arte/v2/motor.ts. Sem imports, pra rodar também no Node.
 * Documento: docs/arte/motor-personagens-v2.md.
 */

export type Sexo = 'm' | 'f';
/** Ponto no mestre (pixels do 1024×1536). */
export interface Ponto { x: number; y: number }
/** Tinta de uma parte: canal (pele, cabelo, olhos, roupa, roupa2, metal...) e máscara opcional. */
export interface Tinta { canal: string; mascara?: string; /** Teto de luminância (0–255): mais claro que isso não é pintado (dente, brilho). */ ate?: number;
  /** Centra o tom mais comum da peça na cor escolhida (padrão nos canais de roupa: as artes vêm em cinzas de claridades diferentes). */ meio?: boolean;
  /** Os cinzas exatos da arte (ex.: os 7 do cabelo): cada um vira a parada correspondente da rampa, sem achatar mecha nem sombra. */ degraus?: number[] }
/** Uma parte desenhada de um item, numa camada. */
export interface Parte {
  camada: string;
  /** Arquivo por corpo: chave = id do corpo, id do molde ou "*" (qualquer). Caminho relativo a assets/personagens2/jogo/. */
  arquivos: Record<string, string>;
  tinta?: Tinta[];
  /** Arquivo da parte por expressão (só peças de rosto). */
  expr?: Record<string, Record<string, string>>;
}
/** Uma peça do manifesto (cabelo, olho, roupa, uniforme, ruga...). */
export interface Item {
  slot: string; categoria: string; partes: Parte[];
  /** "tela": desenhada no molde, entra 1:1. "ancora": desenhada num corpo de referência e posicionada por âncora. */
  ajuste: 'tela' | 'ancora';
  moldes?: string[]; feito_para?: string; ancora?: string; medida?: string;
  sexo?: Sexo | '*'; idade?: [number, number];
  /** Partes do corpo escondidas quando a peça está vestida (máscaras do corpo). */
  esconde_corpo?: string[];
  /** Apaga as camadas listadas acima da borda de cima da peça (boné por cima de cabelo volumoso), sem precisar de máscara. */
  corta_acima?: string[];
  /** Recorta pixels de outras camadas (ex.: o boné corta o cabelo de cima). */
  recorta?: { camada: string; mascara: string }[];
  /** Slots que a peça substitui (ex.: uniforme substitui roupa de cima e de baixo). */
  substitui?: string[];
  /** Valores do visual antigo que esta peça representa (cabelo:black, topo:camiseta, acc:cap...). */
  equivale?: string[];
  peso?: number; estado?: 'ok' | 'provisorio' | 'teste' | 'arquivado'; nota?: string;
}
/** Um corpo-base. */
export interface Corpo {
  sexo: Sexo; idade: [number, number]; estrutura: string; molde: string; arquivo: string;
  tinta?: Tinta[]; ancoras: Record<string, Ponto>; medidas?: Record<string, number>;
  retrato: { x: number; y: number; lado: number };
  /** Máscaras do próprio corpo (bracos, pes, orelhas...): arquivo em jogo/. */
  mascaras?: Record<string, string>;
  estado?: 'ok' | 'provisorio' | 'teste' | 'arquivado'; nota?: string;
}
/** O manifesto central (assets/personagens2/manifesto.json). */
export interface Manifesto {
  versao: number; tela_mestre: { largura: number; altura: number }; grade: number;
  recorte_corpo: { x: number; y: number; largura: number; altura: number };
  ordem: string[]; slots: Record<string, string[]>; estruturas: Record<string, number>;
  rampas: Record<string, string[][] | string[]>;
  corpos: Record<string, Corpo>; itens: Record<string, Item>;
}
/** O visual de uma pessoa no motor novo (é calculado; nada disso vai no save). */
export interface Visual {
  corpo: string; idade: number; expr?: string;
  /** slot → id do item. */
  itens: Record<string, string>;
  /** canal → rampa (pele, cabelo, olhos) ou "item:canal" → rampa (roupa de cada peça). */
  rampas: Record<string, string[]>;
}
/** Um passo do desenho. Coordenadas no mestre. */
export interface Op { camada: string; arquivo: string; x: number; y: number; escala: number; tinta: { rampa: string[]; mascara?: string; ate?: number; meio?: boolean; degraus?: number[]; igualarPele?: boolean }[]; item: string }
/** O plano completo de um personagem. */
export interface Plano { corpo: string; ops: Op[]; esconde: string[]; recortes: { camada: string; mascara: string; x: number; y: number; escala: number }[]; faltando: string[];
  /** Peças que apagam camadas acima da própria borda de cima: a camada da peça e as camadas apagadas. */
  cortaAcima?: { camada: string; alvos: string[] }[] }

/** Hash estável (FNV-1a) → 0..1. */
export function hash01(t: string): number { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
/** Escolha estável: cada candidato tira um número pela semente; ganha o maior (ponderado pelo peso). Incluir peça nova só muda quem ela ganha. */
export function escolherEstavel<T extends string>(semente: string, ids: T[], peso: (id: T) => number = () => 1): T | null {
  let melhor: T | null = null, v = -1;
  for (const id of ids) { const p = Math.max(0.0001, peso(id)), s = Math.pow(hash01(semente + '|' + id), 1 / p); if (s > v) { v = s; melhor = id; } }
  return melhor;
}

/** O arquivo de uma parte para um corpo: pelo id do corpo, depois pelo molde, depois "*". */
export function arquivoPara(p: Parte, corpoId: string, corpo: Corpo): string | null { return p.arquivos[corpoId] ?? p.arquivos[corpo.molde] ?? p.arquivos['*'] ?? null; }

/** A peça serve nesse corpo, nesse sexo e nessa idade? */
export function compativel(M: Manifesto, itemId: string, corpoId: string, idade?: number): boolean {
  const it = M.itens[itemId], c = M.corpos[corpoId]; if (!it || !c) return false;
  if (it.sexo && it.sexo !== '*' && it.sexo !== c.sexo) return false;
  const ida = idade ?? c.idade[0]; if (it.idade && (ida < it.idade[0] || ida > it.idade[1])) return false;
  if (it.ajuste === 'ancora') {
    const ref = it.feito_para ? M.corpos[it.feito_para] : null; if (!ref || !it.ancora) return false;
    return !!c.ancoras[it.ancora] && !!ref.ancoras[it.ancora];
  }
  // "tela": precisa de arquivo pro corpo ou pro molde dele (ou "*" com o molde na lista)
  return it.partes.every(p => p.arquivos[corpoId] || p.arquivos[c.molde] || (p.arquivos['*'] && (!it.moldes || it.moldes.includes(c.molde))));
}

/** Onde a peça entra no corpo: deslocamento (no mestre) e escala uniforme (nunca estica um eixo só). */
export function posicionar(M: Manifesto, itemId: string, corpoId: string): { x: number; y: number; escala: number } {
  const it = M.itens[itemId], c = M.corpos[corpoId];
  if (!it || !c || it.ajuste !== 'ancora' || !it.feito_para || !it.ancora) return { x: 0, y: 0, escala: 1 };
  const ref = M.corpos[it.feito_para]; const a = ref.ancoras[it.ancora], b = c.ancoras[it.ancora];
  let escala = 1; if (it.medida && ref.medidas?.[it.medida] && c.medidas?.[it.medida]) escala = Math.max(0.6, Math.min(1.4, c.medidas[it.medida] / ref.medidas[it.medida]));
  return { x: b.x - a.x * escala, y: b.y - a.y * escala, escala };
}

/** Escolhe o corpo pela pessoa: sexo, idade e estrutura (com sorteio estável entre as que servem). */
export function corpoPara(M: Manifesto, sexo: Sexo, idade: number, semente: string, preferida?: string | null): string | null {
  // corpo arquivado fica no manifesto (o laboratório ainda mostra), mas o jogo não sorteia mais
  const ok = Object.keys(M.corpos).filter(id => { const c = M.corpos[id]; return c.estado !== 'arquivado' && c.sexo === sexo && idade >= c.idade[0] && idade <= c.idade[1]; });
  if (!ok.length) return null;
  if (preferida) { const p = ok.filter(id => M.corpos[id].estrutura === preferida); if (p.length) return escolherEstavel(semente + 'corpo', p); }
  return escolherEstavel(semente + 'corpo', ok, id => M.estruturas[M.corpos[id].estrutura] ?? 1);
}

/** Lugares de roupa cuja pintura de pele (braço da regata, pé do chinelo) é igualada à pele do corpo. */
const PELE_EM_ROUPA = ['roupa_cima', 'roupa_baixo', 'calcado', 'jaqueta', 'uniforme'];
/** Monta o plano de desenho do visual: camadas em ordem, tinta de cada parte, máscaras e recortes. */
export function planejar(M: Manifesto, v: Visual): Plano {
  const c = M.corpos[v.corpo], faltando: string[] = [];
  if (!c) return { corpo: v.corpo, ops: [], esconde: [], recortes: [], faltando: ['corpo:' + v.corpo] };
  const rampa = (canal: string, item: string) => v.rampas[`${item}:${canal}`] ?? v.rampas[canal] ?? null;
  const ops: Op[] = [{ camada: 'corpo', arquivo: c.arquivo, x: 0, y: 0, escala: 1, item: v.corpo, tinta: (c.tinta ?? []).flatMap(t => { const r = rampa(t.canal, v.corpo); return r ? [{ rampa: r, mascara: t.mascara, ate: t.ate }] : []; }) }];
  const esconde = new Set<string>(), recortes: Plano['recortes'] = [], cortaAcima: NonNullable<Plano['cortaAcima']> = [];
  const subst = new Set(Object.values(v.itens).flatMap(id => M.itens[id]?.substitui ?? []));
  for (const [slot, id] of Object.entries(v.itens)) {
    if (subst.has(slot)) continue;
    const it = M.itens[id]; if (!it) { faltando.push(id); continue; }
    if (!compativel(M, id, v.corpo, v.idade)) { faltando.push(id + '@' + v.corpo); continue; }
    const pos = posicionar(M, id, v.corpo);
    for (const p of it.partes) {
      let arq = arquivoPara(p, v.corpo, c); if (!arq) { faltando.push(id + ':' + p.camada); continue; }
      if (v.expr && p.expr?.[v.expr]) arq = p.expr[v.expr][v.corpo] ?? p.expr[v.expr][c.molde] ?? p.expr[v.expr]['*'] ?? arq;
      ops.push({ camada: p.camada, arquivo: arq, x: pos.x, y: pos.y, escala: pos.escala, item: id, tinta: (p.tinta ?? []).flatMap(t => { const r = rampa(t.canal, id); return r ? [{ rampa: r, mascara: t.mascara, ate: t.ate, meio: t.meio ?? t.canal.startsWith('roupa'), degraus: t.degraus, igualarPele: t.canal === 'pele' && PELE_EM_ROUPA.includes(it.slot) }] : []; }) });
    }
    (it.esconde_corpo ?? []).forEach(m => esconde.add(m));
    (it.recorta ?? []).forEach(r => recortes.push({ ...r, ...pos }));
    if (it.corta_acima?.length) for (const p of it.partes) cortaAcima.push({ camada: p.camada, alvos: it.corta_acima });
  }
  const ord = (k: string) => { const i = M.ordem.indexOf(k); return i < 0 ? 999 : i; };
  ops.sort((a, b) => ord(a.camada) - ord(b.camada));
  return { corpo: v.corpo, ops, esconde: [...esconde].filter(m => c.mascaras?.[m]), recortes, faltando, cortaAcima };
}

/** Problemas do manifesto (arquivo faltando, camada desconhecida, âncora inexistente...). Só observa. */
export function conferirManifesto(M: Manifesto, existe: (arquivo: string) => boolean = () => true): string[] {
  const P: string[] = [];
  for (const [id, c] of Object.entries(M.corpos)) {
    if (!existe(c.arquivo)) P.push(`corpo ${id}: arquivo ${c.arquivo} não existe`);
    for (const k of ['topo_cabeca', 'olhos', 'queixo', 'ombros', 'cintura', 'pes']) if (!c.ancoras[k]) P.push(`corpo ${id}: falta a âncora ${k}`);
    for (const [m, a] of Object.entries(c.mascaras ?? {})) if (!existe(a)) P.push(`corpo ${id}: máscara ${m} (${a}) não existe`);
  }
  for (const [id, it] of Object.entries(M.itens)) {
    if (!M.slots[it.slot]) P.push(`item ${id}: slot ${it.slot} não existe`);
    if (it.ajuste === 'ancora' && (!it.feito_para || !M.corpos[it.feito_para])) P.push(`item ${id}: feito_para ausente ou desconhecido`);
    for (const p of it.partes) {
      if (!M.ordem.includes(p.camada)) P.push(`item ${id}: camada ${p.camada} não está na ordem`);
      for (const a of Object.values(p.arquivos)) if (!existe(a)) P.push(`item ${id}: arquivo ${a} não existe`);
      for (const t of p.tinta ?? []) if (t.mascara && !existe(t.mascara)) P.push(`item ${id}: máscara de tinta ${t.mascara} não existe`);
    }
    for (const r of it.recorta ?? []) if (!M.ordem.includes(r.camada)) P.push(`item ${id}: recorta camada desconhecida ${r.camada}`);
  }
  return P;
}
