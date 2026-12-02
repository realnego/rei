// Barbearia e salão de beleza (aba Grana → Bens): cada lugar tem preço e serviços próprios, e o provador
// capilar mostra o resultado antes de pagar. Regras em src/game/cabelo.ts; gera HTML e os botões chamam
// funções do jogo expostas no window.
import { CORES_CABELO, CORTES, SALOES, SERVICOS, TEXTURAS, comprimentoAtual, opcoesServico, precoServico, precisaDescolorir, type EstiloCabelo, type Genes } from '../game/cabelo';

/** O que a tela precisa do jogo. */
export interface JogoSalao {
  genes: Genes; estilo: EstiloCabelo; disponiveis: string[]; dinheiro: number;
  preco: (v: number) => number; fmt: (v: number) => string;
  /** Retrato e corpo como está e como fica (com o serviço escolhido). */
  antes: string; depois: string; depoisCorpo: string;
  manutencao: number;
}

let salao = SALOES[0].id, serv = 'corte', alvo: string | null = null;
export const salaoAtual = () => ({ salao: SALOES.find(x => x.id === salao)!, serv, alvo });
export function escolherSalao(id: string): void { if (SALOES.some(x => x.id === id)) { salao = id; const s = SALOES.find(x => x.id === id)!; if (!s.servicos.includes(serv)) serv = s.servicos[0]; alvo = null; } }
export function escolherServico(id: string): void { if (SERVICOS[id]) { serv = id; alvo = null; } }
export function escolherAlvo(x: string): void { alvo = x; }
/** Serviço que precisa de escolha (corte ou cor) e ainda não tem. */
export const faltaEscolha = () => ['corte', 'degrade', 'trancas', 'penteado', 'pintar'].includes(serv) && !alvo;

const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nomeCor = (k?: string) => (k ? CORES_CABELO[k]?.nome ?? k : '');

/** O cartão da aba Bens: o cabelo de hoje, manutenção e o botão pro salão. */
export function cartaoSalao(j: JogoSalao): string {
  const c = j.estilo.corte ? CORTES[j.estilo.corte] : null, comp = comprimentoAtual(j.estilo);
  return `<div class="card"><h3>💈 CABELO</h3><div class="nrow"><img src="${j.antes}" alt="" style="width:64px;height:64px;border-radius:10px;image-rendering:pixelated"><div class="nb">
    <b>${c ? esc(c.nome) : 'Sem cabelo'}</b><small>${esc(TEXTURAS[j.genes.tex])} natural · ${j.estilo.tinta ? '🎨 ' + esc(nomeCor(j.estilo.tinta)) + ' (natural: ' + esc(nomeCor(j.genes.cor)) + ')' : esc(nomeCor(j.genes.cor))}${j.estilo.alis ? ' · alisado' : ''}${c && comp && comp !== c.comp ? ' · cresceu' : ''} · ${j.estilo.meses} ${j.estilo.meses === 1 ? 'mês' : 'meses'} sem cortar</small></div></div>
    <div class="btns" style="margin-top:8px"><button onclick="openSheet(salaoSheet)">💈 Barbearia e salão</button><button class="alt" onclick="cabeloManut()">${j.estilo.manut ? '✅ Manutenção todo mês' : '🧴 Manter o corte todo mês'} (${j.fmt(j.preco(j.manutencao))})</button></div></div>`;
}

/** O provador capilar: escolhe o lugar, o serviço e o corte ou a cor, vê antes e depois e só paga se quiser. */
export function telaSalao(j: JogoSalao): string {
  const S = SALOES.find(x => x.id === salao)!, ops = opcoesServico(serv, j.genes, j.estilo, j.disponiveis);
  const preco = j.preco(precoServico(S, serv, j.genes, alvo ?? undefined, j.estilo));
  let escolha = '';
  if (serv === 'pintar') escolha = `<div class="sal-cores">${ops.map(k => `<button class="sal-cor${alvo === k ? ' sel' : ''}" style="background:${CORES_CABELO[k].tons[3]} !important" title="${esc(CORES_CABELO[k].nome)}" aria-label="${esc(CORES_CABELO[k].nome)}" onclick="salaoAlvo('${k}')"></button>`).join('')}</div>
    ${alvo ? `<small>${esc(nomeCor(alvo))}${precisaDescolorir(j.genes, alvo) && !j.estilo.desc ? ' · precisa descolorir antes (já tá no preço)' : ''}</small>` : '<small>Escolhe a cor.</small>'}`;
  else if (ops.length) escolha = `<div class="chips">${ops.map(id => `<button class="${alvo === id ? '' : 'alt'}" style="padding:6px 9px;font-size:11px" onclick="salaoAlvo('${id}')">${esc(CORTES[id].nome)}</button>`).join('')}</div>`;
  else if (['corte', 'degrade', 'penteado'].includes(serv)) escolha = '<small>Nenhum corte desse tipo serve no teu cabelo agora.</small>';
  const nada = faltaEscolha() || (serv === 'alisar' && j.genes.tex === 'liso') || (serv === 'natural' && !j.estilo.tinta && !j.estilo.alis);
  return `<div class="sh-hero"><div style="font-size:40px">💈</div><div><b>${esc(S.nome)}</b><small>${esc(S.desc)}</small></div></div>
  <div class="chips" style="margin:8px 0">${SALOES.map(x => `<button class="${x.id === salao ? '' : 'alt'}" style="padding:6px 9px;font-size:11px" onclick="salaoLugar('${x.id}')">${esc(x.nome)}</button>`).join('')}</div>
  <div class="chips">${S.servicos.map(k => `<button class="${k === serv ? '' : 'alt'}" style="padding:6px 9px;font-size:11px" onclick="salaoServ('${k}')">${SERVICOS[k].icone} ${esc(SERVICOS[k].nome)}</button>`).join('')}</div>
  <div style="margin:8px 0">${escolha}</div>
  <div class="sal-prov"><figure><img src="${j.antes}" alt="Antes"><figcaption>Antes</figcaption></figure><figure><img src="${j.depois}" alt="Depois"><figcaption>Depois</figcaption></figure><figure class="sal-corpo"><img src="${j.depoisCorpo}" alt=""></figure></div>
  <div class="btns" style="margin-top:8px"><button onclick="salaoPagar()" ${nada || j.dinheiro < preco ? 'disabled' : ''}>Pagar ${j.fmt(preco)}</button><button class="alt" onclick="closeSheet()">Sair sem fazer</button></div>
  <style>.sal-prov{display:flex;gap:8px;align-items:flex-end;justify-content:center}.sal-prov figure{margin:0;text-align:center}.sal-prov img{width:96px;height:96px;border-radius:10px;image-rendering:pixelated;display:block}.sal-prov .sal-corpo img{width:auto;height:150px;border-radius:0;object-fit:contain}.sal-prov figcaption{font-size:11px}
  .sal-cores{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:5px}.sal-cor{aspect-ratio:1;min-height:34px;border:2px solid #241d20;border-radius:6px;padding:0}.sal-cor.sel{outline:3px solid #f2cf3a;outline-offset:1px}</style>`;
}
