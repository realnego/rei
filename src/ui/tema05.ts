/**
 * HUD 05 (lote 05 do ChatGPT): ícones 16×16 em PNG e a troca de visual (body.t05).
 * As molduras e estados de botão estão em src/ui/tema05.css; aqui ficam os ícones, que o jogo pede por nome
 * (pxIcon), e os apelidos dos nomes antigos pros novos. Sem o ícone novo, o jogo usa o desenhado por código.
 */
import './tema05.css';

const URLS = import.meta.glob('../../assets/ui/hud05/icone_*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const ICONES: Record<string, string> = Object.fromEntries(Object.entries(URLS).map(([k, v]) => [k.replace(/^.*\/icone_|\.png$/g, ''), v]));

/** Nome antigo do jogo → nome do ícone novo (quando não é o mesmo). */
export const APELIDOS: Record<string, string> = {
  house: 'casa', shop: 'loja', warn: 'aviso', feliz: 'smile', neutro: 'humor', alerta: 'alerta', hour: 'hour', inicio: 'inicio',
  passar_mes: 'passar_mes', capacete: 'capacete', bairro: 'bairro', check: 'check', lock: 'lock', fechar: 'fechar', recolher: 'recolher',
};
/** Na barra de baixo, os ícones novos próprios da navegação. */
export const NAV_05: Record<string, string> = { casa: 'inicio', cidade: 'cidade', person: 'vida', brief: 'trampo', gun: 'rua', money: 'grana', jail: 'jail', book: 'book' };

/** URL do ícone novo pra esse nome (ou apelido), ou '' se não houver. */
export function icone05(nome: string): string { return ICONES[APELIDOS[nome] ?? nome] ?? ICONES[nome] ?? ''; }
/** Quais ícones novos existem (pra testes e pra tela de ajustes). */
export const NOMES_05 = Object.keys(ICONES);

/** Liga ou desliga o visual 05 na página (classe body.t05). */
export function aplicarTema05(ligado: boolean): void { if (typeof document !== 'undefined') document.body.classList.toggle('t05', ligado); }
