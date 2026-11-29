// Laboratório de Personagens: monta um personagem do kit modular, ajusta cada camada (x, y, escala,
// ordem), mostra as âncoras e exporta os ajustes no formato de assets/characters/metadata/pecas.json.
// Ferramenta de desenvolvimento: não entra no jogo.
import { CORPOS, PECAS, SLOTS, TONS, montar, peca, slotDe, type Ajuste, type Ancora } from '../../src/arte/modular/encaixe';
import { desenharVisual, urlDe } from '../../src/arte/modular/desenho';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const MARGEM = 60;
interface Estado { corpo: string; tom?: string; pecas: Record<string, string>; ajustes: Record<string, Record<string, Ajuste>>; ocultas: string[]; sel?: string; fundo: string; zoom: number }
const PADRAO: Estado = { corpo: 'masc_adulto', pecas: { torso: 'bib-01-13', pernas: 'bib-04-02', pescoco: 'bib-10-03', cabelo: 'bib-08-01' }, ajustes: {}, ocultas: [], fundo: 'escuro', zoom: 0.6 };
let st: Estado = carregar();

function carregar(): Estado {
  try { const s = JSON.parse(localStorage.getItem('lab-personagem') || 'null'); if (s && CORPOS[s.corpo]) return { ...PADRAO, ...s }; } catch { /* sem armazenamento */ }
  return structuredClone(PADRAO);
}
function avisar(t: string): void { $('estado').textContent = t; }
const ajustesDoCorpo = () => (st.ajustes[st.corpo] ??= {});
const idsVestidos = () => Object.values(st.pecas).filter(Boolean);

// ---------- painel de peças ----------
function montarPainel(): void {
  $('corpo').innerHTML = Object.entries(CORPOS).map(([id, c]) => `<option value="${id}" ${id === st.corpo ? 'selected' : ''}>${id}${c.provisorio ? ' (provisório)' : ''}</option>`).join('');
  $('tons').innerHTML = `<button title="tom original" aria-pressed="${!st.tom}" data-tom="" style="background:conic-gradient(#c98d5f 0 50%,#555 0)"></button>` +
    TONS.map(t => `<button title="${t}" aria-pressed="${st.tom === t}" data-tom="${t}" style="background:${t}"></button>`).join('');
  const soOk = ($('soOk') as HTMLInputElement).checked;
  $('slots').innerHTML = Object.keys(SLOTS).map(s => {
    const lista = PECAS.filter(p => SLOTS[s].includes(p.categoria) && p.corpos.includes(st.corpo) && (!soOk || p.status !== 'incompativel'));
    return `<div class="slot"><h2>${s} <small>(${lista.length})</small></h2>
      <select data-slot="${s}"><option value="">— nenhuma —</option>${lista.map(p => `<option value="${p.id}" ${st.pecas[s] === p.id ? 'selected' : ''}>${p.id} · ${p.categoria}${p.status !== 'ok' ? ' · ' + p.status : ''}</option>`).join('')}</select>
      <div class="mini" data-mini="${s}">${lista.map(p => `<button data-peca="${p.id}" data-slot="${s}" aria-pressed="${st.pecas[s] === p.id}" title="${p.id} · ${p.categoria} · ${p.status}"><img alt="" data-src="${p.arquivo}"><i class="st-${p.status}"></i></button>`).join('')}</div></div>`;
  }).join('');
  // miniaturas carregam só quando aparecem
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const im = e.target as HTMLImageElement; io.unobserve(im); urlDe(im.dataset.src!).then(u => { im.src = u; }).catch(() => {}); }), { root: null, rootMargin: '200px' });
  document.querySelectorAll<HTMLImageElement>('.mini img').forEach(im => io.observe(im));
}

// ---------- desenho ----------
let fila = 0;
async function desenhar(): Promise<void> {
  const n = ++fila, c = CORPOS[st.corpo];
  const cv = await desenharVisual({ corpo: st.corpo, tom: st.tom, pecas: idsVestidos(), ajustes: ajustesDoCorpo(), ocultas: st.ocultas }, MARGEM);
  if (n !== fila) return;
  const x = cv.getContext('2d')!;
  if (($('caixas') as HTMLInputElement).checked) {
    x.lineWidth = 2;
    for (const l of montar(st.corpo, idsVestidos(), ajustesDoCorpo())) {
      x.strokeStyle = l.id === st.sel ? '#f3c623' : 'rgba(120,200,255,.6)'; x.strokeRect(MARGEM + l.lugar.x, MARGEM + l.lugar.y, l.lugar.w, l.lugar.h);
    }
  }
  if (($('ancoras') as HTMLInputElement).checked) {
    x.font = '14px system-ui'; x.fillStyle = '#ff4fd8'; x.strokeStyle = 'rgba(255,79,216,.5)';
    for (const [k, y] of Object.entries(c.ancoras) as [Ancora | 'centro_x', number][]) {
      if (k === 'centro_x') { x.beginPath(); x.moveTo(MARGEM + y, 0); x.lineTo(MARGEM + y, cv.height); x.stroke(); continue; }
      x.beginPath(); x.moveTo(MARGEM - 20, MARGEM + y); x.lineTo(MARGEM + c.largura + 20, MARGEM + y); x.stroke();
      x.fillText(k, MARGEM + c.largura + 4, MARGEM + y - 3);
    }
  }
  const alvo = $('cv') as HTMLCanvasElement;
  alvo.width = cv.width; alvo.height = cv.height; alvo.getContext('2d')!.drawImage(cv, 0, 0);
  alvo.style.width = Math.round(cv.width * st.zoom) + 'px';
  $('tela').className = 'tela f-' + st.fundo;
  listarCamadas();
  avisar(`${st.corpo}${c.provisorio ? ' (corpo provisório)' : ''} · ${idsVestidos().length} peças · ${cv.width}×${cv.height}px`);
}

function listarCamadas(): void {
  const lista = montar(st.corpo, idsVestidos(), ajustesDoCorpo()).filter((l, i, a) => a.findIndex(o => o.id === l.id) === i).reverse();
  $('camadas').innerHTML = lista.map(l => `<div class="cam" role="option" tabindex="0" data-cam="${l.id}" aria-selected="${l.id === st.sel}">
    <input type="checkbox" data-ver="${l.id}" ${st.ocultas.includes(l.id) ? '' : 'checked'} aria-label="mostrar ${l.id}"><span><b>${l.id}</b> ${l.categoria}</span><span>${l.ordem}</span></div>`).join('');
  const p = st.sel ? peca(st.sel) : undefined, a = st.sel ? ajustesDoCorpo()[st.sel] ?? {} : {};
  $('sel').innerHTML = p ? `<b>${p.id}</b> · ${p.categoria} · <b>${p.status}</b><br>${p.nota ?? 'Sem observação.'}<br><small>${p.origem.folha}, linha ${p.origem.linha}, coluna ${p.origem.coluna}</small>`
    : st.sel ? `<b>${st.sel}</b> (corpo base)` : 'Toca numa camada pra ajustar.';
  ($('dx') as HTMLInputElement).value = String(a.dx ?? 0); ($('dy') as HTMLInputElement).value = String(a.dy ?? 0); ($('esc') as HTMLInputElement).value = String(a.escala ?? 1);
}

function mudarAjuste(parte: Ajuste): void {
  if (!st.sel || !peca(st.sel)) return;
  const A = ajustesDoCorpo(); A[st.sel] = { ...(A[st.sel] ?? {}), ...parte };
  desenhar();
}

// ---------- eventos ----------
document.addEventListener('click', e => {
  const t = e.target as HTMLElement;
  const tom = t.closest<HTMLElement>('[data-tom]'); if (tom) { st.tom = tom.dataset.tom || undefined; montarPainel(); desenhar(); return; }
  const pc = t.closest<HTMLElement>('[data-peca]'); if (pc) { const s = pc.dataset.slot!; st.pecas[s] = st.pecas[s] === pc.dataset.peca ? '' : pc.dataset.peca!; st.sel = st.pecas[s] || undefined; montarPainel(); desenhar(); return; }
  const cam = t.closest<HTMLElement>('[data-cam]'); if (cam && !(t as HTMLInputElement).dataset.ver) { st.sel = cam.dataset.cam; listarCamadas(); desenhar(); }
});
document.addEventListener('change', e => {
  const t = e.target as HTMLInputElement | HTMLSelectElement;
  if (t.id === 'corpo') { st.corpo = t.value; montarPainel(); desenhar(); }
  else if (t.dataset.slot) { st.pecas[t.dataset.slot] = t.value; st.sel = t.value || undefined; montarPainel(); desenhar(); }
  else if ((t as HTMLInputElement).dataset.ver) { const id = (t as HTMLInputElement).dataset.ver!; st.ocultas = (t as HTMLInputElement).checked ? st.ocultas.filter(x => x !== id) : [...st.ocultas, id]; desenhar(); }
  else if (t.id === 'soOk') montarPainel();
  else if (t.id === 'fundo') { st.fundo = t.value; desenhar(); }
  else if (t.id === 'ancoras' || t.id === 'caixas') desenhar();
  else if (t.id === 'dx') mudarAjuste({ dx: +t.value }); else if (t.id === 'dy') mudarAjuste({ dy: +t.value }); else if (t.id === 'esc') mudarAjuste({ escala: +t.value || 1 });
});
$('zoom').addEventListener('input', e => { st.zoom = +(e.target as HTMLInputElement).value; ($('cv') as HTMLCanvasElement).style.width = Math.round(($('cv') as HTMLCanvasElement).width * st.zoom) + 'px'; });
$('subir').onclick = () => mudarAjuste({ ordem: (ajustesDoCorpo()[st.sel!]?.ordem ?? 0) + 1 });
$('descer').onclick = () => mudarAjuste({ ordem: (ajustesDoCorpo()[st.sel!]?.ordem ?? 0) - 1 });
$('zerar').onclick = () => { if (st.sel) { delete ajustesDoCorpo()[st.sel]; desenhar(); } };
$('sortear').onclick = () => {
  const soOk = ($('soOk') as HTMLInputElement).checked;
  for (const s of Object.keys(SLOTS)) {
    const lista = PECAS.filter(p => SLOTS[s].includes(p.categoria) && p.corpos.includes(st.corpo) && (!soOk || p.status !== 'incompativel'));
    st.pecas[s] = lista.length && Math.random() < (['pernas', 'torso', 'cabelo'].includes(s) ? 1 : 0.5) ? lista[Math.floor(Math.random() * lista.length)].id : '';
  }
  st.sel = undefined; montarPainel(); desenhar();
};
$('salvar').onclick = () => { try { localStorage.setItem('lab-personagem', JSON.stringify(st)); avisar('Salvo neste navegador.'); } catch { avisar('Este navegador não deixou salvar. Use Exportar.'); } };
$('exportar').onclick = () => {
  // formato de pecas.json: ajuste por peça e por corpo
  const porPeca: Record<string, Record<string, Ajuste>> = {};
  for (const [corpo, aj] of Object.entries(st.ajustes)) for (const [id, a] of Object.entries(aj)) if (peca(id) && Object.keys(a).length) (porPeca[id] ??= {})[corpo] = a;
  const txt = JSON.stringify({ visual: { corpo: st.corpo, tom: st.tom, pecas: idsVestidos() }, ajustes: porPeca }, null, 1);
  ($('saida') as HTMLTextAreaElement).value = txt;
  navigator.clipboard?.writeText(txt).then(() => avisar('Metadados copiados. Cola pro Claude ou em pecas.json.'), () => avisar('Copia o texto da caixa.'));
};
for (const s of Object.keys(st.pecas)) if (st.pecas[s] && slotDe(peca(st.pecas[s])?.categoria ?? '') !== s) delete st.pecas[s];
($('fundo') as HTMLSelectElement).value = st.fundo; ($('zoom') as HTMLInputElement).value = String(st.zoom);
// ?grade=categoria&corpo=...: veste cada peça da categoria no corpo, lado a lado (conferência em massa)
const Q = new URLSearchParams(location.search);
if (Q.get('grade')) {
  const cat = Q.get('grade')!, corpo = Q.get('corpo') || st.corpo, base = (Q.get('com') || '').split(',').filter(Boolean);
  document.body.innerHTML = `<div id="grade" style="display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#1d2129"></div>`;
  const lista = PECAS.filter(p => p.categoria === cat && p.corpos.includes(corpo));
  Promise.all(lista.map(async p => {
    const cv = await desenharVisual({ corpo, tom: Q.get('tom') || undefined, pecas: [...base, p.id] }, MARGEM);
    const f = document.createElement('figure'); f.style.cssText = 'margin:0;color:#ddd;font:11px monospace;text-align:center';
    cv.style.width = (cv.width * +(Q.get('zoom') || 0.28)) + 'px'; f.append(cv, Object.assign(document.createElement('figcaption'), { textContent: p.id + ' ' + p.status }));
    return f;
  })).then(fs => { $('grade').append(...fs); (window as unknown as { pronto: boolean }).pronto = true; });
} else {
  montarPainel(); desenhar();
  (window as unknown as { pronto: boolean }).pronto = true;
}
