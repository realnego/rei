// A tela "Viver o bairro": reputação, moradores (com conversa por escolhas) e atividades.
// Só monta HTML com o que o jogo passa; os botões chamam funções do jogo (bairroAtiv, bairroFalar,
// bairroAssunto). Regras em src/game/bairros.ts.

/** O que a tela precisa saber, já calculado pelo jogo. */
export interface TelaBairro {
  bairro: string;
  rep: number;
  nivel: { nome: string; indice: number; proximo?: number; desconto: number };
  /** O que o nível atual já abre (desconto, festa, indicação, gente nova). */
  portas: string[];
  restantes: number;
  porMes: number;
  moradores: { id: string; nome: string; papel: string; emoji: string; rosto: string }[];
  atividades: { id: string; emoji: string; nome: string; preco: string; texto: string; pode: boolean }[];
  /** O que aconteceu na última atividade (mostrado no topo). */
  resultado?: string;
}

/** A conversa aberta com um morador. */
export interface TelaConversa {
  id: string; nome: string; papel: string; jeito: string; rosto: string;
  fala: string; resposta?: string;
  opcoes: { t: string; on: string; pode: boolean; dica?: string }[];
}

const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ID = /^[a-z0-9_]+$/;
const jsId = (id: string) => (ID.test(id) ? id : '');

function barra(rep: number, proximo?: number): string {
  return `<div class="bvd-barra" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(rep)}" aria-label="Reputação no bairro">
    <i style="width:${Math.max(2, Math.min(100, rep))}%"></i>${proximo != null ? `<em style="left:${proximo}%"></em>` : ''}</div>`;
}

/** A tela principal do bairro. */
export function telaBairro(t: TelaBairro): string {
  css();
  const prox = t.nivel.proximo != null ? `Falta ${Math.ceil(t.nivel.proximo - t.rep)} pro próximo nível` : 'Nível máximo: tu é cria daqui';
  let h = `<div class="bvd">
  <div class="bvd-topo"><div class="bvd-ic">🏘️</div><div><b>${esc(t.bairro)}</b><small>Tu é <b>${esc(t.nivel.nome)}</b> aqui · ${Math.round(t.rep)}/100</small></div></div>
  ${barra(t.rep, t.nivel.proximo)}<small class="bvd-prox">${prox}</small>
  ${t.resultado ? `<div class="bvd-resp">${esc(t.resultado)}</div>` : ''}
  ${t.portas.length ? `<div class="bvd-portas">${t.portas.map(p => `<span>${esc(p)}</span>`).join('')}</div>` : '<small class="bvd-dica">Conversa com os moradores e faz coisas por aqui pra ganhar a confiança do bairro.</small>'}`;
  h += `<h4>👥 Moradores</h4>`;
  h += t.moradores.length
    ? t.moradores.map(m => `<div class="act bvd-mor"><div class="bvd-quem"><div class="bvd-rosto">${m.rosto}</div><div><b>${esc(m.emoji)} ${esc(m.nome)}</b><small>${esc(m.papel)}</small></div></div><button onclick="bairroFalar('${jsId(m.id)}')">💬 Falar</button></div>`).join('')
    : '<small class="bvd-dica">Ninguém daqui te conhece direito ainda. Faz umas coisas pelo bairro.</small>';
  h += `<h4>📍 O que fazer aqui <small>(${t.restantes} de ${t.porMes} esse mês)</small></h4>`;
  h += t.atividades.map(a => `<div class="act"><div><b>${esc(a.emoji)} ${esc(a.nome)}</b><small>${esc(a.texto)}</small></div><button ${a.pode ? '' : 'disabled'} onclick="bairroAtiv('${jsId(a.id)}')">${esc(a.preco)}</button></div>`).join('');
  return h + '</div>';
}

/** A conversa com um morador: fala dele, a resposta da última escolha e as opções. */
export function telaConversa(c: TelaConversa): string {
  css();
  return `<div class="bvd">
  <div class="sh-hero bvd-hero">${c.rosto}<div><b>${esc(c.nome)}</b><small>${esc(c.papel)}</small><small class="bvd-jeito">${esc(c.jeito)}</small></div></div>
  <div class="bvd-fala">"${esc(c.fala)}"</div>
  ${c.resposta ? `<div class="bvd-resp">${esc(c.resposta)}</div>` : ''}
  <div class="bvd-ops">${c.opcoes.map(o => `<button ${o.pode ? '' : 'disabled'} onclick="${o.on}">${esc(o.t)}${o.dica ? `<small>${esc(o.dica)}</small>` : ''}</button>`).join('')}</div>
  </div>`;
}

let pronto = false;
function css(): void {
  if (pronto || typeof document === 'undefined') return;
  pronto = true;
  const st = document.createElement('style');
  st.textContent = `
.bvd h4{margin:14px 0 6px;font-size:13px;letter-spacing:.5px}.bvd h4 small{opacity:.7;font-weight:normal}
.bvd-topo{display:flex;gap:10px;align-items:center}.bvd-topo b{font-size:17px}.bvd-topo small{display:block;opacity:.85}
.bvd-ic{font-size:34px}
.bvd-barra{position:relative;height:10px;border-radius:6px;background:rgba(255,255,255,.12);margin-top:10px;overflow:visible}
.bvd-barra i{position:absolute;inset:0 auto 0 0;border-radius:6px;background:linear-gradient(90deg,#ffb347,#ff6b35)}
.bvd-barra em{position:absolute;top:-3px;width:2px;height:16px;background:#fff;opacity:.6}
.bvd-prox,.bvd-dica{display:block;opacity:.75;margin-top:4px}
.bvd-portas{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.bvd-portas span{font-size:12px;padding:3px 8px;border-radius:999px;background:rgba(255,179,71,.18);border:1px solid rgba(255,179,71,.5)}
.bvd-quem{display:flex;gap:10px;align-items:center;min-width:0;text-align:left}.bvd-quem small{display:block}.bvd-rosto{flex:none}
.bvd-hero small{display:block}.bvd-jeito{opacity:.75;font-style:italic;margin-top:4px}
.bvd-fala{margin:12px 0 6px;padding:10px 12px;border-radius:12px 12px 12px 2px;background:rgba(255,255,255,.08);font-size:14px;line-height:1.4}
.bvd-resp{margin:6px 0;padding:8px 12px;border-left:3px solid #ffb347;opacity:.95;font-size:13px;line-height:1.4}
.bvd-ops{display:flex;flex-direction:column;gap:6px;margin-top:10px}.bvd-ops button{text-align:left}.bvd-ops button small{display:block;opacity:.75;font-size:11px}
`;
  document.head.append(st);
}
