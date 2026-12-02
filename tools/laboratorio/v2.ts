// Laboratório v2: bancada do motor novo de personagens (src/arte/v2). Monta um personagem com o
// manifesto, mostra âncoras, recorte, retrato, grade e máscaras, testa expressões e tons de pele,
// importa PNGs novos (corpos, peças, máscaras) com o mesmo tratamento do importador de lotes, deixa
// marcar âncoras clicando, compara o desenho antigo com o novo e mostra os tamanhos reais do jogo.
// Ferramenta de desenvolvimento: não entra no jogo. Manual: docs/arte/motor-personagens-v2.md.
import MAN from '../../assets/personagens2/manifesto.json';
import { criarMotorV2 } from '../../src/arte/v2/motor';
import { conferirManifesto, compativel, posicionar, type Manifesto, type Visual, type Item, type Corpo, type Ponto } from '../../src/arte/v2/regras';
import { visualDe } from '../../src/arte/v2/traduzir';
import { analisar, binarizarAlfa, reduzirPorBloco, rampaDeCor, tirarVerde, type Raw } from '../../src/arte/v2/imagem';
import { EXPRESSOES } from '../../src/arte/desenho/pessoa';
import { pessoaURL } from '../../src/arte/desenho/jogo';
import { cenaURL } from '../../src/ui/cenas';
import PX from '../../data/arte_pixel.json';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const M = structuredClone(MAN) as unknown as Manifesto;
const URLS = import.meta.glob('../../assets/personagens2/jogo/**/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const importados = new Map<string, string>(); // caminho → dataURL (o que foi importado aqui)
const urlDe = (a: string) => importados.get(a) ?? URLS['../../assets/personagens2/jogo/' + a];
const motor = criarMotorV2(M, urlDe, () => { desenhar(); comparar(true); });
let amostra: Record<string, unknown>[] = [];
const G = M.grade, ANCORAS = ['topo_cabeca', 'centro_cabeca', 'olhos', 'nariz', 'boca', 'queixo', 'orelha_e', 'orelha_d', 'pescoco', 'ombros', 'ombro_e', 'ombro_d', 'peito', 'cintura', 'quadril', 'virilha', 'cotovelo_e', 'cotovelo_d', 'pulso_e', 'pulso_d', 'joelho_e', 'joelho_d', 'tornozelo_e', 'tornozelo_d', 'pes'];
const lote: { corpos: (Corpo & { id: string })[]; itens: (Item & { id: string })[]; arquivos: Record<string, string> } = { corpos: [], itens: [], arquivos: {} };

interface Estado { corpo: string; idade: number; expr: string; pele: number; cabelo: string; olhos: string; itens: Record<string, string>; cores: Record<string, string> }
let st: Estado = (() => { try { const s = JSON.parse(localStorage.getItem('lab-v2') || 'null'); if (s) return s; } catch { /* sem armazenamento */ } return { corpo: Object.keys(M.corpos)[0] ?? '', idade: 25, expr: '', pele: 3, cabelo: '#2a1a10', olhos: '#3b2412', itens: {}, cores: {} }; })();
const guardar = () => { try { localStorage.setItem('lab-v2', JSON.stringify(st)); } catch { /* sem armazenamento */ } };
const avisar = (t: string) => { $('estado').textContent = t; };

function visual(): Visual | null {
  if (!M.corpos[st.corpo]) return null;
  const rampas: Record<string, string[]> = { pele: (M.rampas.pele as string[][])[st.pele] ?? rampaDeCor('#a46c45'), cabelo: rampaDeCor(st.cabelo), olhos: rampaDeCor(st.olhos) };
  for (const [id, cor] of Object.entries(st.cores)) rampas[id + ':roupa'] = rampaDeCor(cor);
  const itens = Object.fromEntries(Object.entries(st.itens).filter(([, id]) => id && M.itens[id]));
  return { corpo: st.corpo, idade: st.idade, expr: st.expr || undefined, itens, rampas };
}

// ---------- painel ----------
function painel(): void {
  const manter = ['iSlot', 'iFeito', 'iAncora', 'iExpr', 'cEstr', 'mDono', 'aNome'].map(id => [id, ($(id) as HTMLSelectElement).value] as const);
  const P = conferirManifesto(M, a => !!urlDe(a));
  $('status').textContent = `${Object.keys(M.corpos).length} corpos · ${Object.keys(M.itens).length} peças no manifesto · ${importados.size} imagens importadas aqui`;
  $('probs').innerHTML = P.slice(0, 30).map(p => `<li>${p}</li>`).join('');
  $('corpo').innerHTML = Object.entries(M.corpos).map(([id, c]) => `<option value="${id}" ${id === st.corpo ? 'selected' : ''}>${id} (${c.sexo}, ${c.idade[0]}–${c.idade[1]}, ${c.estrutura})${c.estado && c.estado !== 'ok' ? ' · ' + c.estado : ''}</option>`).join('') || '<option value="">— nenhum corpo ainda —</option>';
  $('expr').innerHTML = `<option value="">neutro</option>` + EXPRESSOES.filter(e => e !== 'neutro').map(e => `<option ${st.expr === e ? 'selected' : ''}>${e}</option>`).join('');
  ($('idade') as HTMLInputElement).value = String(st.idade); ($('corCabelo') as HTMLInputElement).value = st.cabelo; ($('corOlhos') as HTMLInputElement).value = st.olhos;
  $('tons').innerHTML = (PX.SKIN as string[]).map((c, i) => `<button aria-pressed="${st.pele === i}" title="pele ${i}" data-pele="${i}" style="background:${c}"></button>`).join('');
  $('slots').innerHTML = Object.keys(M.slots).map(slot => {
    const ok = Object.keys(M.itens).filter(id => M.itens[id].slot === slot && compativel(M, id, st.corpo, st.idade));
    if (!ok.length && !st.itens[slot]) return '';
    const sel = st.itens[slot] ?? '', cor = st.cores[sel] ?? '#7a2e3b';
    return `<div class="slot"><label>${slot} <small>(${ok.length})</small><select data-slot="${slot}"><option value="">—</option>${ok.map(id => `<option value="${id}" ${sel === id ? 'selected' : ''}>${id}${M.itens[id].estado && M.itens[id].estado !== 'ok' ? ' · ' + M.itens[id].estado : ''}</option>`).join('')}</select></label>${sel && M.itens[sel]?.partes.some(p => p.tinta?.some(t => t.canal === 'roupa')) ? `<input type="color" data-cor="${sel}" value="${cor}" title="cor da peça">` : '<span></span>'}<span></span></div>`;
  }).join('') + `<small>Slots sem peça pra esse corpo ficam escondidos: ${Object.keys(M.slots).filter(sl => !Object.keys(M.itens).some(id => M.itens[id].slot === sl && compativel(M, id, st.corpo, st.idade))).join(', ')}.</small>`;
  const mc = Object.keys(M.corpos[st.corpo]?.mascaras ?? {}), marc = new Set([...document.querySelectorAll<HTMLInputElement>('#oclusao input:checked')].map(i => i.value));
  $('oclusao').innerHTML = mc.length ? `<b>Testar oclusão (o que some do corpo):</b> ${mc.map(m => `<label class="lh"><input type="checkbox" value="${m}" ${marc.has(m) ? 'checked' : ''}> ${m}</label>`).join('')}` : 'Este corpo ainda não tem máscaras de oclusão.';
  const cams = [...new Set(M.ordem)]; $('soCam').innerHTML = `<option value="">todas</option>` + cams.map(c => `<option>${c}</option>`).join('');
  $('iSlot').innerHTML = Object.keys(M.slots).map(s => `<option>${s}</option>`).join(''); trocaSlot();
  $('iFeito').innerHTML = Object.keys(M.corpos).map(id => `<option>${id}</option>`).join('');
  $('iAncora').innerHTML = $('aNome').innerHTML = ANCORAS.map(a => `<option>${a}</option>`).join('');
  $('iExpr').innerHTML = `<option value="">neutra / normal</option>` + EXPRESSOES.filter(e => e !== 'neutro').map(e => `<option>${e}</option>`).join('');
  $('cEstr').innerHTML = Object.keys(M.estruturas).map(e => `<option>${e}</option>`).join('');
  $('mDono').innerHTML = [...Object.keys(M.corpos), ...Object.keys(M.itens)].map(id => `<option>${id}</option>`).join('');
  for (const [id, v] of manter) { const el = $(id) as HTMLSelectElement; if (v && [...el.options].some(o => o.value === v)) el.value = v; }
  const cam = ($('iCamada') as HTMLSelectElement).value; trocaSlot(); if (cam) ($('iCamada') as HTMLSelectElement).value = cam;
}
function trocaSlot(): void { const s = ($('iSlot') as HTMLSelectElement).value; $('iCamada').innerHTML = (M.slots[s] ?? []).map(c => `<option>${c}</option>`).join(''); }

// ---------- desenho ----------
function desenhar(): void {
  const v = visual(), cv = $<HTMLCanvasElement>('cv'), x = cv.getContext('2d')!, z = +($('zoom') as HTMLSelectElement).value;
  const W = M.tela_mestre.largura / G, H = M.tela_mestre.altura / G; cv.width = W * z; cv.height = H * z; x.imageSmoothingEnabled = false;
  if (!v) { avisar('Importa um corpo-base pra começar (painel da direita).'); return; }
  const esconder = [...document.querySelectorAll<HTMLInputElement>('#oclusao input:checked')].map(i => i.value);
  const so = ($('soCam') as HTMLSelectElement).value, F = motor.compor(v, { semMascaras: !($('vMasc') as HTMLInputElement).checked, soCamadas: so ? ['corpo', so] : undefined, esconder });
  if (!F) { avisar('carregando imagens…'); return; }
  x.drawImage(F, 0, 0, W * z, H * z);
  if (($('vCebola') as HTMLInputElement).checked) { const C = motor.compor({ ...v, itens: {} }, { soCamadas: ['corpo'] }); if (C) { x.globalAlpha = 0.45; x.drawImage(C, 0, 0, W * z, H * z); x.globalAlpha = 1; } }
  const c = M.corpos[v.corpo], k = z / G;
  if (($('vGrade') as HTMLInputElement).checked && z >= 2) { x.strokeStyle = '#ffffff18'; x.lineWidth = 1; for (let i = 0; i <= W; i++) { x.beginPath(); x.moveTo(i * z + 0.5, 0); x.lineTo(i * z + 0.5, H * z); x.stroke(); } for (let j = 0; j <= H; j++) { x.beginPath(); x.moveTo(0, j * z + 0.5); x.lineTo(W * z, j * z + 0.5); x.stroke(); } }
  if (($('vRec') as HTMLInputElement).checked) { const R = M.recorte_corpo; x.strokeStyle = '#4da3ff'; x.setLineDash([6, 4]); x.strokeRect(R.x * k, R.y * k, R.largura * k, R.altura * k); x.setLineDash([]); }
  if (($('vRet') as HTMLInputElement).checked) { const q = c.retrato; x.strokeStyle = '#f3c623'; x.strokeRect(q.x * k, q.y * k, q.lado * k, q.lado * k); }
  if (($('vAnc') as HTMLInputElement).checked) { x.font = `${10 + z}px sans-serif`; for (const [n, p] of Object.entries(c.ancoras)) { x.fillStyle = '#ff3a6a'; x.fillRect(p.x * k - 3, p.y * k - 3, 6, 6); x.fillStyle = '#ffd0dc'; x.fillText(n, p.x * k + 6, p.y * k + 4); } }
  const P = motor.plano(v), pos = Object.values(v.itens).filter(id => M.itens[id]?.ajuste === 'ancora').map(id => `${id}: x ${Math.round(posicionar(M, id, v.corpo).x)}, y ${Math.round(posicionar(M, id, v.corpo).y)}, escala ${posicionar(M, id, v.corpo).escala.toFixed(2)}`);
  avisar(`${P.ops.length} camadas · ${P.esconde.length ? 'esconde ' + P.esconde.join(', ') + ' · ' : ''}${P.recortes.length ? P.recortes.length + ' recorte(s) · ' : ''}${P.faltando.length ? 'falta: ' + P.faltando.join(', ') : 'nada faltando'}${pos.length ? ' · ' + pos.join(' | ') : ''}`);
  reais(v);
}
function reais(v: Visual): void {
  const fundo = (x: CanvasRenderingContext2D) => { x.fillStyle = '#2a2f45'; x.fillRect(0, 0, 96, 96); };
  const corpo = motor.corpoURL(v), ret = motor.retratoURL(v, fundo, 'lab'); if (!corpo || !ret) return;
  const cena = cenaURL({ id: 'sala', periodo: 'tarde', clima: 'limpo', festa: null });
  $('reais').innerHTML = [[40, 'HUD 40px'], [56, 'lista 56px'], [96, 'ficha 96px']].map(([n, t]) => `<figure><img src="${ret}" width="${n}" height="${n}" alt=""><figcaption>${t}</figcaption></figure>`).join('') +
    `<figure><img src="${corpo}" width="72" height="168" alt=""><figcaption>corpo pequeno</figcaption></figure><figure><img src="${corpo}" width="144" height="336" alt=""><figcaption>corpo em cena 336px</figcaption></figure>` +
    `<figure><div class="cena"><img class="bg" src="${cena.url}" alt=""><img class="p" src="${corpo}" alt=""></div><figcaption>no cenário (sala)</figcaption></figure>`;
}
function comparar(manter = false): void {
  const fundo = (x: CanvasRenderingContext2D) => { x.fillStyle = '#2a2f45'; x.fillRect(0, 0, 96, 96); };
  const out: string[] = [];
  if (!manter || !amostra.length) { const r = () => Math.random(); amostra = Array.from({ length: 8 }, () => ({ g: r() < 0.5 ? 'm' : 'f', sk: Math.floor(r() * 6), hc: Math.floor(r() * 5), hs: Math.floor(r() * 9), ey: Math.floor(r() * 2), mo: Math.floor(r() * 4), bd: Math.floor(r() * 3), brow: Math.floor(r() * 2), sh: Math.floor(r() * 10), acc: r() < 0.3 ? ['cap'] : [] })); }
  for (const f of amostra) {
    const antigo = pessoaURL(f, 'b', 192, 448, fundo, 'lab'), v = visualDe(M, f), novo = v ? motor.corpoURL(v) : null;
    out.push(`<div><img src="${antigo}" alt=""><img src="${novo ?? ''}" alt="" ${novo ? '' : 'style="opacity:.2"'}><span>antigo</span><span>${v ? (novo ? 'novo' : 'carregando') : 'sem corpo novo'}</span></div>`);
  }
  $('comp').innerHTML = out.join('');
}

// ---------- importação ----------
async function lerPNG(f: File): Promise<Raw> {
  const b = await createImageBitmap(f), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d')!; x.drawImage(b, 0, 0);
  const d = x.getImageData(0, 0, b.width, b.height); return { w: b.width, h: b.height, d: d.data };
}
const paraURL = (r: Raw) => { const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.d), r.w, r.h), 0, 0); return c.toDataURL(); };
async function importar(): Promise<void> {
  const fs = [...(($('arquivos') as HTMLInputElement).files ?? [])], tipo = ($('iTipo') as HTMLSelectElement).value, id = ($('iId') as HTMLInputElement).value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
  if (!fs.length) return avisar('Escolhe um ou mais PNGs.'); if (tipo !== 'mascara' && !id) return avisar('Dá um id pra peça ou corpo.');
  const linhas: string[] = [];
  for (const f of fs) {
    let r = await lerPNG(f); const a0 = analisar(r, G), obs: string[] = [];
    if (r.w !== M.tela_mestre.largura || r.h !== M.tela_mestre.altura) obs.push(`<b class="er">tamanho ${r.w}×${r.h} (o certo é ${M.tela_mestre.largura}×${M.tela_mestre.altura})</b>`);
    if (a0.verdes) { r = tirarVerde(r); obs.push('verde removido'); } if (a0.fracSemi > 0.02) obs.push(`<span class="av">${Math.round(a0.fracSemi * 100)}% meio-transparente</span>`);
    r = binarizarAlfa(r); const a = analisar(r, G);
    if (a.encostaBorda) obs.push('<span class="av">encosta na borda</span>'); if (a.fracBlocosLisos < 0.6) obs.push(`<span class="av">${Math.round(a.fracBlocosLisos * 100)}% na grade 4px</span>`);
    const tinta = ($('iTinta') as HTMLSelectElement).value; if (tipo === 'item' && tinta && a.fracCinza < 0.9) obs.push(`<span class="av">tingível mas ${Math.round(a.fracCinza * 100)}% cinza</span>`);
    const red = reduzirPorBloco(r, G), url = paraURL(red);
    const dono = tipo === 'mascara' ? ($('mDono') as HTMLSelectElement).value : id, caminho = `lab/${dono}/${f.name}`;
    importados.set(caminho, url); motor.registrar(caminho, url); lote.arquivos[caminho] = f.name;
    if (tipo === 'corpo') {
      const caixa = a.caixa ?? { x: 384, y: 160, w: 256, h: 1300 }, cx = Math.round(caixa.x + caixa.w / 2), top = caixa.y, chao = caixa.y + caixa.h, alt = chao - top;
      const ancoras: Record<string, Ponto> = M.corpos[id]?.ancoras ?? propor(cx, top, alt);
      const c: Corpo = { sexo: ($('cSexo') as HTMLSelectElement).value as 'm' | 'f', idade: [+($('cIdMin') as HTMLInputElement).value, +($('cIdMax') as HTMLInputElement).value], estrutura: ($('cEstr') as HTMLSelectElement).value,
        molde: ($('cMolde') as HTMLInputElement).value || id, arquivo: caminho, ancoras, medidas: { largura_cabeca: Math.round(alt / 8.6) }, retrato: retratoDe(ancoras), tinta: [{ canal: 'pele' }], estado: 'teste' };
      M.corpos[id] = c; lote.corpos = lote.corpos.filter(x => x.id !== id).concat([{ id, ...c }]); st.corpo = id;
    } else if (tipo === 'item') {
      const slot = ($('iSlot') as HTMLSelectElement).value, camada = ($('iCamada') as HTMLSelectElement).value, ajuste = ($('iAjuste') as HTMLSelectElement).value as 'tela' | 'ancora', expr = ($('iExpr') as HTMLSelectElement).value;
      const it: Item = M.itens[id] ?? { slot, categoria: slot, ajuste, partes: [], estado: 'teste' };
      Object.assign(it, { slot, ajuste, moldes: ($('iMoldes') as HTMLInputElement).value.split(',').map(s => s.trim()).filter(Boolean), equivale: ($('iEquiv') as HTMLInputElement).value.split(',').map(s => s.trim()).filter(Boolean) });
      if (!it.moldes!.length) delete it.moldes; if (ajuste === 'ancora') Object.assign(it, { feito_para: ($('iFeito') as HTMLSelectElement).value, ancora: ($('iAncora') as HTMLSelectElement).value, medida: ($('iMedida') as HTMLSelectElement).value || undefined });
      let p = it.partes.find(x => x.camada === camada); if (!p) { p = { camada, arquivos: {} }; it.partes.push(p); }
      if (expr) { p.expr ??= {}; p.expr[expr] = { '*': caminho }; } else p.arquivos['*'] = caminho;
      p.tinta = tinta ? [{ canal: tinta }] : undefined;
      M.itens[id] = it; lote.itens = lote.itens.filter(x => x.id !== id).concat([{ id, ...it }]); st.itens[slot] = id; st.cores[id] ??= '#7a2e3b';
    } else {
      const nome = ($('mNome') as HTMLInputElement).value.trim() || 'mascara';
      if (M.corpos[dono]) { const c = M.corpos[dono]; if (nome === 'pele') c.tinta = [{ canal: 'pele', mascara: caminho }]; else (c.mascaras ??= {})[nome] = caminho; }
      else if (M.itens[dono]) { const it = M.itens[dono]; if (nome.startsWith('recorte:')) (it.recorta ??= []).push({ camada: nome.slice(8), mascara: caminho }); else if (nome === 'tinta2') it.partes[0].tinta = [...(it.partes[0].tinta ?? []), { canal: 'roupa2', mascara: caminho }]; else (it.esconde_corpo ??= []).push(nome); }
    }
    linhas.push(`<tr><td>${f.name}</td><td>${a.caixa ? `${a.caixa.x},${a.caixa.y} ${a.caixa.w}×${a.caixa.h}` : '<b class="er">vazia</b>'}</td><td>${obs.join(' · ') || '<span class="ok">ok</span>'}</td></tr>`);
  }
  $('relatorio').innerHTML = `<table><tr><th>arquivo</th><th>ocupa</th><th>observações</th></tr>${linhas.join('')}</table>`;
  motor.limparCache(); guardar(); painel(); desenhar();
}
/** Âncoras propostas pela silhueta (proporção de 7,5 cabeças); ajusta clicando. */
function propor(cx: number, top: number, alt: number): Record<string, Ponto> {
  const y = (f: number) => Math.round(top + alt * f), P = (f: number, dx = 0) => ({ x: cx + dx, y: y(f) }), om = Math.round(alt * 0.115);
  return { topo_cabeca: P(0), centro_cabeca: P(0.065), olhos: P(0.067), nariz: P(0.09), boca: P(0.108), queixo: P(0.133), pescoco: P(0.15), ombros: P(0.172), ombro_e: P(0.172, -om), ombro_d: P(0.172, om), peito: P(0.265), cintura: P(0.405), quadril: P(0.475), virilha: P(0.53), joelhos: P(0.755), tornozelos: P(0.97), pes: P(1) };
}
function retratoDe(a: Record<string, Ponto>): Corpo['retrato'] { const t = a.topo_cabeca, q = a.queixo, cab = q.y - t.y, lado = Math.round((cab * 1.75) / G) * G; return { x: Math.round((t.x - lado / 2) / G) * G, y: Math.round((t.y - cab * 0.3) / G) * G, lado }; }

// ---------- eventos ----------
document.addEventListener('change', e => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.slot) { st.itens[t.dataset.slot] = t.value; if (t.value && !st.cores[t.value]) st.cores[t.value] = '#7a2e3b'; painel(); }
  else if (t.dataset.cor) st.cores[t.dataset.cor] = t.value;
  else if (t.id === 'corpo') { st.corpo = t.value; painel(); } else if (t.id === 'idade') { st.idade = +t.value; painel(); } else if (t.id === 'expr') st.expr = t.value;
  else if (t.id === 'corCabelo') st.cabelo = t.value; else if (t.id === 'corOlhos') st.olhos = t.value;
  else if (t.id === 'fundo') $('tela').className = 'tela f-' + t.value;
  else if (t.id === 'iTipo') { $('iItem').hidden = t.value !== 'item'; $('iCorpo').hidden = t.value !== 'corpo'; $('iMasc').hidden = t.value !== 'mascara'; return; }
  else if (t.id === 'iSlot') return trocaSlot(); else if (t.id === 'arquivos' || t.id.startsWith('i') || t.id.startsWith('c') || t.id.startsWith('m') || t.id === 'aNome') return;
  guardar(); desenhar();
});
document.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.pele) { st.pele = +b.dataset.pele; painel(); guardar(); desenhar(); }
  else if (b.id === 'sortear') { const r = () => Math.random(), f = { g: r() < 0.5 ? 'm' : 'f', sk: Math.floor(r() * 6), hc: Math.floor(r() * 5), hs: Math.floor(r() * 9), ey: Math.floor(r() * 2), mo: Math.floor(r() * 4), bd: Math.floor(r() * 3), sh: Math.floor(r() * 10) }; const v = visualDe(M, f);
    if (!v) return avisar('Essa pessoa ainda não tem corpo novo (o jogo usaria o desenho antigo).'); st = { ...st, corpo: v.corpo, idade: v.idade, itens: v.itens, pele: f.sk, cores: Object.fromEntries(Object.entries(v.rampas).filter(([k]) => k.endsWith(':roupa')).map(([k, r]) => [k.split(':')[0], r[3]])) }; painel(); guardar(); desenhar(); }
  else if (b.id === 'limpar') { st.itens = {}; painel(); guardar(); desenhar(); }
  else if (b.id === 'importar') void importar();
  else if (b.id === 'comparar') comparar(false);
  else if (b.id === 'aPropor') { const c = M.corpos[st.corpo]; if (!c) return; const F = motor.compor({ corpo: st.corpo, idade: st.idade, itens: {}, rampas: {} }, { soCamadas: ['corpo'] }); if (!F) return; const d = F.getContext('2d')!.getImageData(0, 0, F.width, F.height); const a = analisar({ w: F.width, h: F.height, d: d.data }, 1);
    if (!a.caixa) return; c.ancoras = propor(Math.round((a.caixa.x + a.caixa.w / 2) * G), a.caixa.y * G, a.caixa.h * G); c.retrato = retratoDe(c.ancoras); sincCorpo(); desenhar(); }
  else if (b.id === 'exportar' || b.id === 'baixar') {
    const nome = (a?: string) => (a ? lote.arquivos[a] ?? a : a);
    const L = { lote: 'lab-' + new Date().toISOString().slice(0, 10), autor: 'laboratório v2',
      corpos: lote.corpos.map(c0 => { const c = M.corpos[c0.id] ?? c0; return { ...c, id: c0.id, arquivo: nome(c.arquivo), tinta: c.tinta?.map(t => ({ ...t, mascara: nome(t.mascara) })), mascaras: Object.fromEntries(Object.entries(c.mascaras ?? {}).map(([k, v]) => [k, nome(v)])) }; }),
      itens: lote.itens.map(i0 => { const it = M.itens[i0.id] ?? i0; return { ...it, id: i0.id, partes: it.partes.map(p => ({ ...p, arquivos: Object.fromEntries(Object.entries(p.arquivos).map(([k, v]) => [k, nome(v)])), tinta: p.tinta?.map(t => ({ ...t, mascara: nome(t.mascara) })),
        expr: p.expr ? Object.fromEntries(Object.entries(p.expr).map(([e, m]) => [e, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, nome(v)]))])) : undefined })), recorta: it.recorta?.map(r => ({ ...r, mascara: nome(r.mascara) })) }; }) };
    const txt = JSON.stringify(L, null, 1); ($('saida') as HTMLTextAreaElement).value = txt;
    if (b.id === 'baixar') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'lote.json'; a.click(); }
  }
});
function sincCorpo(): void { const c = lote.corpos.find(x => x.id === st.corpo); if (c) Object.assign(c, { ancoras: M.corpos[st.corpo].ancoras, retrato: M.corpos[st.corpo].retrato }); }
$('cv').addEventListener('click', e => {
  const c = M.corpos[st.corpo]; if (!c) return; const cv = e.currentTarget as HTMLCanvasElement, r = cv.getBoundingClientRect(), z = +($('zoom') as HTMLSelectElement).value;
  const x = Math.round(((e.clientX - r.left) * (cv.width / r.width)) / z * G), y = Math.round(((e.clientY - r.top) * (cv.height / r.height)) / z * G), n = ($('aNome') as HTMLSelectElement).value;
  c.ancoras[n] = { x, y }; if (n === 'topo_cabeca' || n === 'queixo') c.retrato = retratoDe(c.ancoras); sincCorpo(); avisar(`${n} = (${x}, ${y}) no mestre`); desenhar();
});
['vAnc', 'vRec', 'vRet', 'vGrade', 'vMasc', 'vCebola', 'soCam', 'zoom', 'oclusao'].forEach(id => $(id).addEventListener('change', desenhar));
painel(); void motor.precarregar().then(desenhar); desenhar(); comparar();
(window as unknown as { lab2: unknown }).lab2 = { M, motor, st: () => st, compat: (id: string, c: string) => compativel(M, id, c, 25) };
