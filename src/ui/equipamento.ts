// A tela de equipamento e mochila, no layout dos cards das referências do dono: o card com retrato
// e atributos, o quadro com a pessoa no meio e cada item equipado ligado ao lugar do corpo, e o
// inventário em grade. Só equipa: comprar roupa é na loja (aba Grana → Bens, lojaRoupas) e arma e
// colete no Arsenal da Rua. Gera HTML; os botões chamam funções do jogo expostas no window.
import { iconeURL, type Icone } from '../arte/icones';
import { ITENS, MARCAS, MATERIAIS, PALETA, SLOTS, estadoDe, estiloTotal, item, materialDe, naEscama, oleoFixo, oleoDaPeca, valorRevenda, ehJoia, type GuardaRoupa, type Item, type Prova, type Slot } from '../game/equipamento';
import { CONJUNTOS, LOJAS, estadoNaLoja, estoqueDoMes, lojaPorId, precoNaLoja } from '../game/lojas';

/** O que a tela precisa ler do jogo. */
export interface Jogo {
  nome: string; idade: number; ano: number; classe: string; cidade: string;
  saude: number; humor: number; respeito: number; forca: number; estudo: string;
  roupa: GuardaRoupa; dinheiro: number;
  corpoURL: string; retratoURL: string;
  arma: { i: number; nome: string; icone: string } | null;
  armas: { i: number; nome: string; icone: string; n: number }[];
  colete: { i: number; nome: string; r: number } | null;
  coletes: { i: number; nome: string; r: number; n: number }[];
  mochila: { i: number; nome: string; cap: number };
  mochilas: { i: number; nome: string; cap: number; preco: number; rep: number; tem: boolean; pode: boolean }[];
  kits: number; granadas: number; carga: string;
  preco: (v: number) => number; fmt: (v: number) => string;
  /** Corpo de quem compra (peça feita só pra um corpo não aparece pro outro) e o mês (estoque das lojas). */
  sexo?: 'm' | 'f'; mes?: number;
  /** O corpo com as peças do provador vestidas. */
  provaURL?: string;
}

type Lugar = Slot | 'mochila' | 'colete' | 'arma';
let sel: string | null = null;
let lojaSel = 'popular', lojaFiltro: string | null = null, conjSel = CONJUNTOS[0];
/** As peças no provador (só pra ver; nada é comprado até confirmar). */
export const prova: Prova[] = [];

export function selecionar(v: string | null): void { sel = sel === v ? null : v; }
/** Abre a loja (na aba Bens) num lugar do corpo, ou nas mochilas: vai pra primeira loja que vende esse lugar. */
export function abrirLoja(slot?: string): void {
  sel = null; if (!slot) return;
  if (slot === 'mochila') { lojaSel = 'mochila'; return; }
  const l = LOJAS.find(x => x.id === lojaSel && x.slots.includes(slot)) ?? LOJAS.find(x => x.slots.includes(slot)); if (l) { lojaSel = l.id; lojaFiltro = slot; }
}
/** Troca de loja (ou 'mochila') e de filtro por lugar do corpo (null = tudo). */
export function escolherLoja(id: string): void { lojaSel = id; lojaFiltro = null; }
export function filtrarLoja(slot: string | null): void { lojaFiltro = slot || null; }
/** Provador: põe a peça (no lugar dela, tirando a que estava sendo provada ali), muda a cor, tira, limpa. */
export function provaPor(id: string, loja?: string): void {
  const i = item(id); if (!i) return; const k = prova.findIndex(p => item(p.id)?.slot === i.slot); const p: Prova = { id, loja, cor: i.tintavel ? (i.cor ?? PALETA[0]) : undefined };
  if (k >= 0) prova.splice(k, 1, p); else prova.push(p);
}
export function provaCor(id: string, cor: string): void { const p = prova.find(x => x.id === id); if (p && PALETA.includes(cor)) p.cor = cor; }
export function provaTirar(id: string): void { const k = prova.findIndex(x => x.id === id); if (k >= 0) prova.splice(k, 1); }
export function provaLimpar(): void { prova.length = 0; }
export function escolherConjunto(n: string): void { if (CONJUNTOS.includes(n)) conjSel = n; }

const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ic = (i: Icone, marca?: string) => `<img src="${iconeURL(i, marca)}" alt="">`;
const clampN = (v: number, a: number, b: number) => Math.max(a, Math.min(b, Math.round(v)));
/** Clique e teclado (Enter, espaço) no mesmo comando. */
const toque = (cmd: string) => `onclick="${cmd}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${cmd}}"`;

/** Os lugares do quadro: coluna da esquerda, da direita e a fileira de baixo (em % do quadro 100×120). */
const POS: Record<Lugar, [number, number]> = {
  cabeca: [2, 3], oculos: [2, 21], pescoco: [2, 39], relogio: [2, 57], anel: [2, 75],
  camisa: [82, 3], jaqueta: [82, 21], lado: [82, 39], mochila: [82, 57], colete: [82, 75],
  brinco: [2, 101], calca: [18.4, 101], tenis: [34.8, 101], pulseira: [51.2, 101], tornozeleira: [67.6, 101], arma: [84, 101],
};
const ANCORA_EXTRA: Record<'mochila' | 'colete' | 'arma', [number, number]> = { mochila: [0.68, 0.27], colete: [0.5, 0.33], arma: [0.2, 0.55] };
const NOME_EXTRA: Record<'mochila' | 'colete' | 'arma', string> = { mochila: 'Mochila', colete: 'Colete', arma: 'Arma' };
const CORPO = { x: 30.6, y: 6, w: 38.7, h: 90 };

function ancora(l: Lugar): [number, number] {
  const a = (l === 'mochila' || l === 'colete' || l === 'arma') ? ANCORA_EXTRA[l] : SLOTS.find(s => s.id === l)!.ancora;
  return [CORPO.x + CORPO.w * a[0], CORPO.y + CORPO.h * a[1]];
}

const iconeMochila = (i: number): Icone => ({ forma: 'mochila', cor: ['#4a6a3a', '#2b4a7a', '#7a4a2b', '#2b2f36'][i] ?? '#2b4a7a' });
const iconeColete: Icone = { forma: 'colete', cor: '#3b4a3a' };

function tagMarca(i: Item): string {
  const m = MARCAS[i.marca], o = oleoDaPeca(i);
  const oleo = o > 0 ? `<span class="eqx-oleo">🛢️ +${o} óleo</span>` : '';
  if (!m || i.marca === 'sem') return oleo;
  return `<span class="eqx-marca eqx-m-${i.marca}">${esc(m.nome)}</span>${oleo}`;
}
const estiloDe = (i: Item) => i.estilo + (MARCAS[i.marca]?.estilo_extra ?? 0);

function atributos(j: Jogo): [string, number][] {
  const est = estiloTotal(j.roupa);
  const estudo: Record<string, number> = { Superior: 16, Técnico: 13, Médio: 10, Fundamental: 7 };
  const int = Object.entries(estudo).find(([k]) => j.estudo.startsWith(k))?.[1] ?? 8;
  return [
    ['Força', clampN(3 + j.forca * 1.1 + j.saude / 25, 1, 20)],
    ['Inteligência', clampN(int, 1, 20)],
    ['Estilo', clampN(1 + est / 5, 1, 20)],
    ['Carisma', clampN(3 + j.humor / 10 + est / 12, 1, 20)],
    ['Moral na rua', clampN(j.respeito / 5, 0, 20)],
  ];
}

function caixa(l: Lugar, j: Jogo): string {
  const [x, y] = POS[l], nome = l === 'mochila' || l === 'colete' || l === 'arma' ? NOME_EXTRA[l] : SLOTS.find(s => s.id === l)!.nome;
  let conteudo = '', cheio = true;
  if (l === 'mochila') conteudo = ic(iconeMochila(j.mochila.i));
  else if (l === 'colete') { if (j.colete) conteudo = ic(iconeColete); else cheio = false; }
  else if (l === 'arma') { if (j.arma) conteudo = j.arma.icone; else cheio = false; }
  else { const it = item(j.roupa.veste[l]); if (it) conteudo = ic(it.icone, it.marca); else cheio = false; }
  const s = `s:${l}`;
  return `<div role="button" tabindex="0" class="eqx-slot${cheio ? '' : ' vazio'}${sel === s ? ' sel' : ''}" style="left:${x}%;top:${y / 1.2}%" ${toque(`eqxSel('${s}')`)} title="${nome}" aria-label="${nome}">${cheio ? conteudo : `<small>${nome}</small>`}</div>`;
}

function detalhe(j: Jogo): string {
  if (!sel) return '<div class="eqx-dica">Toque num item pra ver, vestir ou guardar.</div>';
  const [t, v] = sel.split(':');
  const bt = (txt: string, on: string, alt = false) => `<button class="${alt ? 'alt' : ''}" onclick="${on}">${txt}</button>`;
  const ficha = (icone: string, nome: string, linha2: string, botoes: string) => `<div class="eqx-det">${icone}<div><b>${nome}</b><small>${linha2}</small><div class="eqx-bts">${botoes}</div></div></div>`;
  if (t === 's' && (v === 'mochila')) return ficha(ic(iconeMochila(j.mochila.i)), esc(j.mochila.nome), `Cabe ${j.mochila.cap} de mercadoria`, bt('🛍️ Trocar na loja', "irLoja('mochila')", true));
  if (t === 's' && v === 'colete') return j.colete ? ficha(ic(iconeColete), esc(j.colete.nome), `-${Math.round(j.colete.r * 100)}% de dano na treta`, bt('Tirar', 'equipVest(0)', true)) : ficha(ic(iconeColete), 'Sem colete', 'Quem vende é o contato de armas', bt('🔫 Ir pro Arsenal', "closeSheet();rsub='arsenal';go('rua')", true));
  if (t === 's' && v === 'arma') return j.arma ? ficha(j.arma.icone, esc(j.arma.nome), 'Na mão', bt('🏠 Guardar a arma', 'equipWeapon(0)', true)) : ficha('<span class="eqx-vazio">✊</span>', 'Desarmado', 'Menos risco de rodar na blitz', '');
  if (t === 's' || t === 'r') {
    const id = t === 's' ? j.roupa.veste[v as Slot] : v, it = item(id);
    if (!it) return ficha('<span class="eqx-vazio">·</span>', SLOTS.find(s => s.id === v)?.nome ?? '', 'Nada aqui', bt('🛍️ Comprar na loja', `irLoja('${v}')`, true));
    const vestido = j.roupa.veste[it.slot] === it.id, est = estadoDe(j.roupa, it.id);
    const venda = j.fmt(valorRevenda(it, est, j.preco)), mat = MATERIAIS[materialDe(it)]?.nome ?? '';
    const extra = `<span class="eqx-est">${ehJoia(it) ? '💍 ' + esc(mat) + ' · ' : ''}🧵 ${Math.round(est)}%${j.roupa.cores?.[it.id] ? ` · <i class="eqx-cor" style="background:${j.roupa.cores[it.id]}"></i>` : ''}</span>`;
    return ficha(ic(it.icone, it.marca), esc(it.nome), `${tagMarca(it)}<span class="eqx-est">✨ estilo +${estiloDe(it)}</span>${extra}`,
      (vestido ? bt('Tirar', `tirarPeca('${it.slot}')`, true) : bt('Vestir', `vestirPeca('${it.id}')`)) + bt(`💸 Vender ${venda}`, `venderPeca('${it.id}')`, true));
  }
  if (t === 'a') { const a = j.armas.find(x => x.i === +v); return a ? ficha(a.icone, esc(a.nome), `Guardada (×${a.n})`, bt('🔫 Equipar', `equipWeapon(${a.i})`)) : ''; }
  if (t === 'v') { const c = j.coletes.find(x => x.i === +v); return c ? ficha(ic(iconeColete), esc(c.nome), `-${Math.round(c.r * 100)}% de dano`, bt('🦺 Vestir', `equipVest(${c.i})`)) : ''; }
  if (t === 'k') return ficha(ic({ forma: 'kit', cor: '#fff' }), `Kit médico ×${j.kits}`, 'Usa sozinho na treta quando a vida cai', '');
  if (t === 'g') return ficha(ic({ forma: 'granada', cor: '#4f5d3a' }), `Granada ×${j.granadas}`, 'Usa no combate', '');
  if (t === 'm') return ficha(ic({ forma: 'caixa', cor: '#c9a26c' }), 'Mercadoria', `Na mochila: ${j.carga}`, bt('📦 Abrir', "invTab='mochila';openSheet(estoqueSheet)"));
  return '';
}

function inventario(j: Jogo): string {
  const cel = (s: string, conteudo: string, n?: number | string) => `<div role="button" tabindex="0" class="eqx-cel${sel === s ? ' sel' : ''}" ${toque(`eqxSel('${s}')`)}>${conteudo}${n != null ? `<i>${n}</i>` : ''}</div>`;
  const guardadas = j.roupa.tem.filter(id => !Object.values(j.roupa.veste).includes(id)).map(item).filter((i): i is Item => !!i);
  const cels = [
    cel('m', ic({ forma: 'caixa', cor: '#c9a26c' }), j.carga),
    ...guardadas.map(i => cel(`r:${i.id}`, ic(i.icone, i.marca))),
    ...j.armas.map(a => cel(`a:${a.i}`, a.icone, a.n > 1 ? `×${a.n}` : undefined)),
    ...j.coletes.map(c => cel(`v:${c.i}`, ic(iconeColete), c.n > 1 ? `×${c.n}` : undefined)),
    ...(j.kits ? [cel('k', ic({ forma: 'kit', cor: '#fff' }), `×${j.kits}`)] : []),
    ...(j.granadas ? [cel('g', ic({ forma: 'granada', cor: '#4f5d3a' }), `×${j.granadas}`)] : []),
  ];
  while (cels.length % 4) cels.push('<div class="eqx-cel vazio"></div>');
  return `<div class="eqx-inv"><div class="eqx-h">Inventário</div><div class="eqx-grade">${cels.join('')}</div></div>`;
}

/** Conjuntos salvos: cada nome guarda o que vai em cada lugar; vestir só usa o que a pessoa ainda tem. */
function conjuntos(j: Jogo): string {
  const C = j.roupa.conjuntos ?? {}, c = C[conjSel], pecas = c ? Object.values(c).map(item).filter((i): i is Item => !!i) : [];
  const falta = pecas.filter(i => !j.roupa.tem.includes(i.id)).length;
  return `<div class="eqx-inv eqx-conj"><div class="eqx-h">Conjuntos</div>
    <div class="eqx-abas">${CONJUNTOS.map(n => `<button class="${conjSel === n ? '' : 'alt'}" onclick="conjEscolher('${n}')">${C[n] ? '✓ ' : ''}${esc(n)}</button>`).join('')}</div>
    <div class="eqx-conj-pecas">${pecas.length ? pecas.map(i => ic(i.icone, i.marca)).join('') : '<small>Nada salvo aqui ainda.</small>'}</div>
    ${falta ? `<small>${falta} peça(s) desse conjunto tu não tem mais.</small>` : ''}
    <div class="eqx-bts">${c ? `<button onclick="conjVestir('${conjSel}')">👕 Vestir</button>` : ''}<button class="alt" onclick="conjSalvar('${conjSel}')">💾 Salvar o que tô vestindo</button>${c ? `<button class="alt" onclick="conjApagar('${conjSel}')">🗑️ Apagar</button>` : ''}</div></div>`;
}

function telaEquip(j: Jogo): string {
  const lugares: Lugar[] = [...SLOTS.map(s => s.id), 'mochila', 'colete', 'arma'];
  const linhas = lugares.map(l => {
    const [x, y] = POS[l], [ax, ay] = ancora(l);
    return `<line x1="${x + 8}" y1="${y + 8}" x2="${ax}" y2="${ay}"/><circle cx="${ax}" cy="${ay}" r="0.9"/>`;
  }).join('');
  const oleo = oleoFixo(j.roupa);
  return `<div class="eqx-card">
    <div class="eqx-tag">${esc(j.nome)}</div>
    <div class="eqx-cab"><div class="eqx-ret"><img src="${j.retratoURL}" alt=""></div>
      <div class="eqx-info"><div>Classe: <b>${esc(j.classe)}</b></div><div>Cidade: <b>${esc(j.cidade)}</b></div><div>Idade: <b>${j.idade}</b></div><div>Ano: <b>${j.ano}</b></div></div></div>
    <div class="eqx-stats">${atributos(j).map(([k, v]) => `<div><span>${k}:</span><b>${v}</b></div>`).join('')}
      <div class="eqx-oleo-linha"><span>Óleo da roupa (enquanto veste):</span><b class="${oleo ? 'quente' : ''}">${oleo ? `+${oleo}` : '0'}</b></div>
      ${naEscama(j.roupa) ? '<div class="eqx-escama">💎 Na escama: chique e no óleo</div>' : ''}</div>
  </div>
  <div class="eqx-quadro"><span class="eqx-pix p1">KEBRADA</span><span class="eqx-pix p2">REC</span>
    <svg viewBox="0 0 100 120" preserveAspectRatio="none">${linhas}</svg>
    <img class="eqx-corpo" src="${j.corpoURL}" alt="" style="left:${CORPO.x}%;top:${CORPO.y / 1.2}%;width:${CORPO.w}%;height:${CORPO.h / 1.2}%">
    ${lugares.map(l => caixa(l, j)).join('')}
  </div>
  ${detalhe(j)}
  ${conjuntos(j)}
  ${inventario(j)}
  <div class="eqx-rodape"><button onclick="irLoja()">🛍️ Comprar roupas (Grana → Bens)</button><button class="alt" onclick="closeSheet()">Fechar</button></div>`;
}

const estrelas = (n: number) => '★'.repeat(Math.max(1, Math.min(5, Math.round(n)))) + '☆'.repeat(5 - Math.max(1, Math.min(5, Math.round(n))));
/** Qualidade da peça (1–5): a do catálogo, ou a do meio da faixa da loja. */
const qualidadeDe = (i: Item, q: [number, number]) => i.qualidade ?? Math.round((q[0] + q[1]) / 2);

/** A loja de roupas, calçados, relógios, joias e mochilas, como cartão da aba Bens. */
export function lojaRoupas(j: Jogo): string {
  estilo();
  const chips = [...LOJAS.map(l => [l.id, l.nome] as [string, string]), ['mochila', 'Mochilas']];
  let cards = '', topo = '';
  const L = lojaPorId(lojaSel);
  if (!L) {
    cards = j.mochilas.map(m => `<div class="eqx-prod">${ic(iconeMochila(m.i))}<b>${esc(m.nome)}</b><small>Cabe ${m.cap}${m.rep ? ` · resp. ${m.rep}+` : ''}</small>
      ${m.tem ? '<span class="eqx-tem">✅ Tem</span>' : `<button onclick="buyBag(${m.i})" ${m.pode ? '' : 'disabled'}>${j.fmt(m.preco)}</button>`}</div>`).join('');
    topo = '<small class="eqx-loja-txt">Mochila maior carrega mais mercadoria.</small>';
  } else {
    const est = estoqueDoMes(L, ITENS, j.mes ?? 0, j.sexo), lugares = [...new Set(est.map(i => i.slot))];
    const ver = lojaFiltro && lugares.includes(lojaFiltro as Slot) ? est.filter(i => i.slot === lojaFiltro) : est;
    topo = `<small class="eqx-loja-txt"><b>${esc(L.nome)}</b> · ${esc(L.desc)} · qualidade ${estrelas(L.qualidade[1])}${L.brecho ? ' · peça usada' : ''} · o estoque muda todo mês.</small>
      <div class="eqx-abas eqx-filtro"><button class="${lojaFiltro ? 'alt' : ''}" onclick="lojaFiltro('')">Tudo</button>${lugares.map(k => `<button class="${lojaFiltro === k ? '' : 'alt'}" onclick="lojaFiltro('${k}')">${esc(SLOTS.find(x => x.id === k)?.nome ?? k)}</button>`).join('')}</div>`;
    cards = ver.map(i => {
      const tem = j.roupa.tem.includes(i.id), vestido = j.roupa.veste[i.slot] === i.id, preco = j.preco(precoNaLoja(L, i)), es = estadoNaLoja(L, i, j.mes ?? 0);
      const mat = ehJoia(i) ? ` · ${esc(MATERIAIS[materialDe(i)]?.nome ?? '')}` : '', provando = prova.some(p => p.id === i.id);
      return `<div class="eqx-prod">${ic(i.icone, i.marca)}<b>${esc(i.nome)}</b><small>${tagMarca(i)}<span class="eqx-est">${estrelas(qualidadeDe(i, L.qualidade))}${mat}${es < 100 ? ` · usada ${es}%` : ''}${i.tintavel ? ' · 🎨 escolhe a cor' : ''}</span></small>
        ${vestido ? '<span class="eqx-tem">✅ Vestindo</span>' : tem ? `<button class="alt" onclick="vestirPeca('${i.id}')">Vestir</button>` : `<button class="alt" onclick="provarPeca('${i.id}','${L.id}')">${provando ? '👀 No provador' : '👕 Provar'}</button><button onclick="comprarPeca('${i.id}','${L.id}')" ${j.dinheiro < preco ? 'disabled' : ''}>${j.fmt(preco)}</button>`}</div>`;
    }).join('') || '<small>Nada pra tu nessa loja esse mês.</small>';
  }
  return `<div class="eqx eqx-loja"><div class="eqx-card eqx-loja-topo"><div class="eqx-tag">Lojas de roupa</div>
    <small class="eqx-loja-txt">Prova antes de comprar. Roupa de marca dá estilo; <b>Ciclone</b> e <b>SemWay</b> são conhecidas da polícia, e corrente grossa chama atenção: somam óleo enquanto tu veste. Joia é patrimônio: ouro revende bem, bijuteria quase nada.</small>
    <div class="eqx-abas">${chips.map(([k, n]) => `<button class="${lojaSel === k ? '' : 'alt'}" onclick="lojaEscolher('${k}')">${esc(n)}</button>`).join('')}</div>${topo}</div>
  <div class="eqx-vitrine">${cards}</div>
  <div class="eqx-rodape">${prova.length ? `<button onclick="openSheet(provSheet)">👕 Provador (${prova.length})</button>` : ''}<button class="alt" onclick="openSheet(eqSheet)">🎒 Ver o que tô vestindo</button></div></div>`;
}

/** O provador: o corpo inteiro com o que já veste e as peças provadas, cor, marca, preço, material e acessórios. Só compra ao confirmar. */
export function telaProvador(j: Jogo): string {
  estilo();
  const linhas = prova.map(p => {
    const i = item(p.id); if (!i) return ''; const L = lojaPorId(p.loja), preco = j.preco(L ? precoNaLoja(L, i) : i.preco), es = L ? estadoNaLoja(L, i, j.mes ?? 0) : 100;
    const tem = j.roupa.tem.includes(i.id), mat = MATERIAIS[materialDe(i)]?.nome ?? '';
    const cores = i.tintavel ? `<div class="eqx-paleta">${PALETA.map(c => `<button class="eqx-sw${p.cor === c ? ' sel' : ''}" style="background:${c} !important" aria-label="cor ${c}" onclick="provarCor('${i.id}','${c}')"></button>`).join('')}</div>` : '<small>Cor e acabamento originais.</small>';
    return `<div class="eqx-det">${ic(i.icone, i.marca)}<div><b>${esc(i.nome)}</b><small>${tagMarca(i)}<span class="eqx-est">${L ? esc(L.nome) + ' · ' : ''}${esc(mat)} · ${estrelas(i.qualidade ?? (L ? qualidadeDe(i, L.qualidade) : 3))}${es < 100 ? ` · usada ${es}%` : ''}</span></small>${cores}
      <div class="eqx-bts">${tem ? '<span class="eqx-tem">✅ Já é tua</span>' : `<button onclick="comprarPeca('${i.id}','${p.loja ?? ''}','${p.cor ?? ''}')" ${j.dinheiro < preco ? 'disabled' : ''}>Comprar ${j.fmt(preco)}</button>`}<button class="alt" onclick="provarTirar('${i.id}')">Tirar</button></div></div></div>`;
  }).join('');
  const total = prova.filter(p => !j.roupa.tem.includes(p.id)).reduce((a, p) => { const i = item(p.id), L = lojaPorId(p.loja); return a + (i ? j.preco(L ? precoNaLoja(L, i) : i.preco) : 0); }, 0);
  const inteira = prova.some(p => item(p.id)?.inteira);
  const veste = (Object.values(j.roupa.veste) as string[]).map(item).filter((i): i is Item => !!i && !prova.some(p => item(p.id)?.slot === i.slot) && !(inteira && i.slot === 'calca'));
  return `<div class="eqx"><div class="eqx-card"><div class="eqx-tag">Provador</div>
    <div class="eqx-prov"><div class="eqx-prov-corpo">${j.provaURL ? `<img src="${j.provaURL}" alt="Como fica">` : ''}</div>
      <div class="eqx-prov-lado"><div class="eqx-h">Continua vestindo</div><div class="eqx-conj-pecas">${veste.map(i => `<span title="${esc(i.nome)}">${ic(i.icone, i.marca)}</span>`).join('') || '<small>Nada</small>'}</div>
      <small>Acessórios: ${veste.filter(ehJoia).map(i => esc(i.nome)).join(', ') || 'nenhum'}</small></div></div></div>
    ${linhas || '<div class="eqx-dica">Nada no provador. Escolhe uma peça na loja e toca em Provar.</div>'}
    <div class="eqx-rodape">${total ? `<small>Falta pagar ${j.fmt(total)} pelo que tá provando.</small>` : ''}<button class="alt" onclick="provarLimpar()">Limpar provador</button><button class="alt" onclick="closeSheet()">Voltar pra loja</button></div></div>`;
}

/** O HTML da folha de equipamento. */
export function telaEquipamento(j: Jogo): string {
  estilo();
  return `<div class="eqx">${telaEquip(j)}</div>`;
}

let _estilo = false;
function estilo(): void {
  if (_estilo || typeof document === 'undefined') return;
  _estilo = true;
  const st = document.createElement('style');
  st.textContent = `
.eqx .eqx-card,.eqx .eqx-prod,.eqx .eqx-det,.eqx .eqx-inv{color:var(--tinta)}
.eqx small{color:#3a3034!important}
.eqx-slot:focus-visible,.eqx-cel:focus-visible{outline:3px solid #3b2bb5;outline-offset:2px}
.eqx{--tinta:#241d20;--papel:#e9dcbf;--papel2:#dccdab;--quadro:#c9c7c1;--etiqueta:#f2cf3a;color:var(--tinta);display:flex;flex-direction:column;gap:10px}
.eqx button{font-family:inherit}
.eqx-prov{display:flex;gap:10px;align-items:flex-start}
.eqx-prov-corpo{flex:none;width:42%;max-width:180px;aspect-ratio:164/384;background:var(--quadro);border:3px solid var(--tinta);border-radius:10px;overflow:hidden}
.eqx-prov-corpo img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block}
.eqx-prov-lado{min-width:0;display:flex;flex-direction:column;gap:6px}
.eqx-conj-pecas{display:flex;flex-wrap:wrap;gap:4px}
.eqx-conj-pecas img{width:34px;height:34px;image-rendering:pixelated}
.eqx-paleta{display:grid;grid-template-columns:repeat(auto-fill,minmax(26px,1fr));gap:4px;margin-top:6px}
.eqx-sw{width:100%;aspect-ratio:1;min-height:26px;border:2px solid var(--tinta);border-radius:5px;padding:0}
.eqx-sw.sel{outline:3px solid #3b2bb5;outline-offset:1px}
.eqx-cor{display:inline-block;width:10px;height:10px;border:1px solid var(--tinta);vertical-align:middle}
.eqx-filtro{margin-top:6px}
.eqx-card{background:var(--papel);border:3px solid var(--tinta);border-radius:14px;padding:12px;box-shadow:0 4px 0 var(--tinta);position:relative}
.eqx-tag{display:block;width:max-content;max-width:90%;margin:0 auto 10px;background:var(--etiqueta);border:3px solid var(--tinta);border-radius:6px;padding:3px 14px;font-family:CorrePx,monospace;font-size:15px;letter-spacing:1px;text-transform:uppercase;box-shadow:0 3px 0 var(--tinta);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.eqx-cab{display:flex;gap:12px;align-items:center}
.eqx-ret{flex:none;width:104px;height:104px;border:3px solid var(--tinta);border-radius:10px;overflow:hidden;background:#1d2547}
.eqx-ret img{width:100%;height:100%;image-rendering:pixelated;display:block}
.eqx-info{font-family:CorrePx,monospace;font-size:11px;line-height:1.75;text-transform:uppercase;min-width:0}
.eqx-info b{font-family:inherit}
.eqx-stats{margin-top:10px;border-top:3px solid var(--tinta);padding-top:8px;display:grid;gap:5px;font-family:CorrePx,monospace;font-size:11px;text-transform:uppercase}
.eqx-stats div{display:flex;justify-content:space-between;align-items:center}
.eqx-stats b{background:var(--tinta);color:#fff;min-width:30px;text-align:center;border-radius:4px;padding:2px 6px;font-variant-numeric:tabular-nums}
.eqx-stats b.quente{background:#c2401f}
.eqx-escama{margin-top:6px;padding:5px 8px;text-align:center;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#1d1a12;background:linear-gradient(90deg,#f3c623,#ffe58a,#f3c623);border:2px solid #1d1a12;border-radius:4px}
.eqx-quadro{position:relative;width:100%;aspect-ratio:100/120;background:var(--quadro);border:3px solid var(--tinta);border-radius:14px;box-shadow:0 4px 0 var(--tinta);overflow:hidden;
  background-image:radial-gradient(circle at 20% 30%,rgba(0,0,0,.06) 0 2px,transparent 3px),radial-gradient(circle at 70% 80%,rgba(0,0,0,.05) 0 2px,transparent 3px),linear-gradient(115deg,transparent 48%,rgba(0,0,0,.08) 49% 50%,transparent 51%)}
.eqx-quadro svg{position:absolute;inset:0;width:100%;height:100%}
.eqx-quadro line{stroke:var(--tinta);stroke-width:.55}
.eqx-quadro circle{fill:var(--tinta)}
.eqx-corpo{position:absolute;image-rendering:pixelated;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(0,0,0,.18))}
.eqx-slot{position:absolute;width:16%;aspect-ratio:1;padding:0;background:rgba(255,255,255,.55);border:2.5px solid var(--tinta);border-radius:10px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 var(--tinta);cursor:pointer}
.eqx-slot img{width:90%;height:90%;object-fit:contain}
.eqx-slot.vazio{border-style:dashed;background:rgba(255,255,255,.22);box-shadow:none}
.eqx-slot small{font-family:CorrePx,monospace;font-size:8px;text-transform:uppercase;opacity:.65;color:var(--tinta)}
.eqx-slot.sel,.eqx-cel.sel{background:var(--etiqueta)}
.eqx-pix{position:absolute;font-family:CorrePx,monospace;font-weight:bold;pointer-events:none;opacity:.22;transform:rotate(-8deg)}
.eqx-pix.p1{left:20%;top:1.5%;font-size:20px;color:#3b2bb5}.eqx-pix.p2{right:22%;bottom:16%;font-size:16px;color:#c2401f;transform:rotate(6deg)}
.eqx-det{display:flex;gap:10px;align-items:center;background:var(--papel);border:3px solid var(--tinta);border-radius:12px;padding:8px 10px;box-shadow:0 3px 0 var(--tinta)}
.eqx-det>img,.eqx-det>span>img,.eqx-det>span{flex:none;width:64px;height:64px;display:flex;align-items:center;justify-content:center}
.eqx-det b{display:block}.eqx-det small{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 6px;align-items:center}
.eqx-vazio{font-size:30px}
.eqx-bts{display:flex;gap:6px;flex-wrap:wrap}.eqx-bts button{padding:6px 10px;font-size:12px}
.eqx-dica{text-align:center;font-size:12px;opacity:.75;color:#e9e4d6}
.eqx-marca{font-size:10px;font-weight:bold;border:2px solid var(--tinta);border-radius:4px;padding:0 5px;background:#fff}
.eqx-m-ciclone{background:#2b5fa8;color:#fff}.eqx-m-semway{background:#2f6b4f;color:#f0c419}.eqx-m-mike{background:#1d1d22;color:#fff}.eqx-m-mangue{background:#2f8a4f;color:#fff}.eqx-m-kebrada{background:#c2401f;color:#fff}
.eqx-oleo{font-size:10px;font-weight:bold;color:#c2401f}
.eqx-est{font-size:10px;font-weight:bold}
.eqx-inv{background:var(--papel);border:3px solid var(--tinta);border-radius:14px;padding:10px;box-shadow:0 4px 0 var(--tinta)}
.eqx-h{font-family:CorrePx,monospace;text-transform:uppercase;font-size:12px;margin-bottom:8px}
.eqx-grade{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.eqx-cel{position:relative;aspect-ratio:1;padding:0;background:var(--papel2);border:2.5px solid var(--tinta);border-radius:9px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.eqx-cel.vazio{cursor:default;opacity:.55}
.eqx-cel img{width:86%;height:86%;object-fit:contain}
.eqx-cel i{position:absolute;right:3px;bottom:2px;font-style:normal;font-size:10px;font-weight:bold;background:var(--tinta);color:#fff;border-radius:4px;padding:0 4px}
.eqx-rodape{display:flex;gap:8px}.eqx-rodape button{flex:1}
.eqx-loja{margin-bottom:14px}
.eqx-loja-txt{display:block;text-align:center;margin-bottom:8px}
.eqx-abas{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.eqx-abas button{padding:5px 9px;font-size:11px}
.eqx-vitrine{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.eqx-prod{background:var(--papel);border:3px solid var(--tinta);border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px;box-shadow:0 3px 0 var(--tinta);min-width:0}
.eqx-prod img{width:72px;height:72px}
.eqx-prod b{font-size:12px;line-height:1.2}.eqx-prod small{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;min-height:18px}
.eqx-prod button{width:100%;padding:6px;font-size:12px;margin-top:auto}
.eqx-tem{font-size:12px;font-weight:bold;margin-top:auto}
`;
  document.head.append(st);
}
