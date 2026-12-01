// Folhas de referência dos personagens como estão HOJE no jogo, parte por parte, pra mandar pra outra IA.
// Gera com o próprio desenhista do jogo (src/arte/desenho/pessoa.ts). Uso: npx vite → /tools/kit-personagens/folhas/
import { AMOSTRA, desenharPessoa, quadroRetrato, EXPRESSOES, type Aparencia } from '../../../src/arte/desenho/pessoa';
import { aparenciaDe } from '../../../src/arte/desenho/aparencia';
import PX from '../../../data/arte_pixel.json';

const raiz = document.getElementById('raiz')!;
const base = (o: Partial<Aparencia>): Aparencia => ({ ...AMOSTRA, ...o, semente: (o.semente ?? 'f') + JSON.stringify(o).length });
function tela(a: Aparencia, k: number, rosto = false): HTMLCanvasElement {
  const d = desenharPessoa(a), src = document.createElement('canvas'); src.width = d.width; src.height = d.height; src.getContext('2d')!.putImageData(d, 0, 0);
  const c = document.createElement('canvas'), x = c.getContext('2d')!; x.imageSmoothingEnabled = false;
  if (rosto) { const q = quadroRetrato(a); c.width = q.lado * k; c.height = q.lado * k; x.drawImage(src, q.x, q.y, q.lado, q.lado, 0, 0, c.width, c.height); }
  else { c.width = d.width * k; c.height = d.height * k; x.drawImage(src, 0, 0, c.width, c.height); }
  return c;
}
function folha(id: string, titulo: string, texto: string, itens: [Aparencia, string][], k = 2, rosto = false) {
  const f = document.createElement('div'); f.className = 'folha'; f.id = id; f.innerHTML = `<h1>${titulo}</h1><p>${texto}</p>`;
  const g = document.createElement('div'); g.className = 'g';
  for (const [a, n] of itens) { const c = document.createElement('div'); c.className = 'c'; c.appendChild(tela(a, k, rosto)); const s = document.createElement('small'); s.textContent = n; c.appendChild(s); g.appendChild(c); }
  f.appendChild(g); raiz.appendChild(f);
}
const SK = PX.SKIN as string[], HC = PX.HAIRC as string[];
const m = (o: Partial<Aparencia> = {}) => base({ sexo: 'm', ...o }), fe = (o: Partial<Aparencia> = {}) => base({ sexo: 'f', cabelo: { estilo: 'longo', cor: HC[1] }, topo: { tipo: 'camiseta', cor: '#7a2e3b' }, ...o });
const roupaNeutra = { topo: { tipo: 'camiseta' as const, cor: '#d8d4cc' }, baixo: { tipo: 'calca' as const, cor: '#3a4a6a' }, calcado: { tipo: 'tenis' as const, cor: '#e8e8e8', sola: '#bbbbbb' } };

// 01 elenco: gente do jogo como ela é sorteada
const rostos = [{ g: 'm', sk: 3, hc: 0, hs: 1, bd: 0 }, { g: 'f', sk: 2, hc: 1, hs: 3 }, { g: 'm', sk: 4, hc: 0, hs: 7, bd: 2, acc: ['cap', 'chain'] }, { g: 'f', sk: 5, hc: 0, hs: 4, acc: ['earring'] },
  { g: 'm', sk: 1, hc: 3, hs: 2, bd: 3, ageV: 44 }, { g: 'f', sk: 3, hc: 2, hs: 5, ageV: 50 }, { g: 'm', sk: 2, old: true, bd: 1, acc: ['glasses'] }, { g: 'f', sk: 4, old: true },
  { g: 'm', sk: 3, kidA: 8 }, { g: 'f', sk: 1, kidA: 11 }, { g: 'm', sk: 0, hc: 4, acc: ['tie'] }, { g: 'f', sk: 3, acc: ['doc'] }, { g: 'm', sk: 4, acc: ['cop', 'copcap'] }, { g: 'm', sk: 3, acc: ['stripes'] }];
folha('f01-elenco', '01 · Elenco: como os personagens aparecem hoje', 'Gerados pelo jogo (pixel art 96×224 por pessoa, aqui ampliado 2×). Jovens, adultos, idosos, crianças, profissões (social, médica, policial) e uniforme da cadeia.',
  rostos.map((f, i) => [aparenciaDe(f as never), ['jovem', 'jovem', 'jovem de boné e corrente', 'jovem de brinco', 'adulto 44', 'adulta 50', 'idoso de óculos', 'idosa', 'criança 8', 'criança 11', 'social', 'médica', 'policial', 'preso'][i]]));
// 02 corpos
folha('f02-corpos', '02 · Corpos base por sexo e idade', 'Mesmo modelo de roupa neutra. Hoje existem 2 corpos (masculino e feminino) em 4 idades; criança tem corpo menor e cabeça maior; idoso pode ter barriga.',
  (['m', 'f'] as const).flatMap(sx => (['crianca', 'jovem', 'adulto', 'velho'] as const).map(id => [base({ sexo: sx, idade: id, ...roupaNeutra, escalaCorpo: id === 'crianca' ? 0.72 : 1, escalaCabeca: id === 'crianca' ? 0.9 : 1, cabelo: { estilo: sx === 'f' ? 'longo' : 'raspado', cor: id === 'velho' ? '#cfcfcb' : HC[0] }, barriga: id === 'velho' }), `${sx === 'm' ? 'masc' : 'fem'} · ${id}`] as [Aparencia, string])));
// 03 pele
folha('f03-pele', '03 · Tons de pele (0 a 5)', 'A mesma pessoa nos 6 tons do jogo.', SK.map((p, i) => [m({ pele: p, ...roupaNeutra }), `pele ${i} ${p}`]), 2);
// 04 cabelos
const estilos = ['franja', 'raspado', 'black', 'twists', 'nago', 'careca', 'lateral', 'longo', 'cacheado', 'trancas', 'coque', 'chanel'] as const;
folha('f04-cabelos-m', '04 · Cabelos (masculino)', 'Os 12 estilos de cabelo que existem hoje, na cabeça masculina (retrato ampliado 5×).', estilos.map(e => [m({ cabelo: { estilo: e, cor: HC[0] }, pele: SK[3] }), e]), 5, true);
folha('f05-cabelos-f', '05 · Cabelos (feminino)', 'Os mesmos 12 estilos na cabeça feminina.', estilos.map(e => [fe({ cabelo: { estilo: e, cor: HC[1] }, pele: SK[2] }), e]), 5, true);
folha('f06-cor-cabelo', '06 · Cores de cabelo', 'As 8 cores de cabelo do jogo.', HC.map(c => [m({ cabelo: { estilo: 'black', cor: c } }), c]), 5, true);
// 07 rosto: barbas e acessórios do rosto
folha('f07-barbas-rosto', '07 · Barba, óculos, brinco, cicatriz', 'Barba 0 a 3 (sem, rala, cavanhaque, cheia) e os acessórios do rosto.', [
  ...[0, 1, 2, 3].map(b => [m({ barba: b, cabelo: { estilo: 'raspado', cor: HC[0] }, pele: SK[3] }), ['sem barba', 'rala', 'cavanhaque', 'cheia'][b]] as [Aparencia, string]),
  [m({ oculos: 'grau' }), 'óculos de grau'], [m({ oculos: 'escuro' }), 'óculos escuro'], [m({ brinco: true }), 'brinco'], [m({ cicatriz: true }), 'cicatriz'], [fe({ brinco: true }), 'brinco (fem)']], 5, true);
// 08 expressões
folha('f08-expressoes-m', '08 · As 11 expressões (masculino)', 'Feitas pixel a pixel por cima do rosto: sobrancelha, olhos, olhar, boca, bochecha, lágrima. Hoje ficam sutis no tamanho do jogo.', EXPRESSOES.map(e => [m({ expr: e, pele: SK[3] }), e]), 6, true);
folha('f09-expressoes-f', '09 · As 11 expressões (feminino)', 'Mesmas expressões no rosto feminino.', EXPRESSOES.map(e => [fe({ expr: e, pele: SK[4], cabelo: { estilo: 'coque', cor: HC[0] } }), e]), 6, true);
// 10 envelhecimento
const pessoa = { g: 'm', sk: 3, hc: 1, hs: 2, ey: 1, mo: 0, bd: 1, sh: 4 };
folha('f10-envelhecimento', '10 · Envelhecimento da mesma pessoa', 'Dos 18 aos 76: grisalho aos poucos depois dos 40, rugas aos 45/55/60. O corte e o olho ficam iguais.', [18, 36, 44, 52, 60, 68, 76].map(a => [aparenciaDe({ ...pessoa, ageV: a === 18 ? undefined : a } as never), `${a} anos`]), 2);
// 11..15 roupas
const topos = ['camiseta', 'moletom', 'camisa', 'regata', 'puffer', 'jaleco', 'farda', 'listrado', 'nenhum'] as const;
folha('f11-topos', '11 · Parte de cima', 'Os 9 tipos de parte de cima.', topos.map(t => [m({ topo: { tipo: t, cor: '#2f6b4f' } }), t]), 2);
const jaq = ['moletom', 'bomber', 'cortavento', 'puffer', 'college', 'couro'] as const;
folha('f12-jaquetas', '12 · Jaquetas (por cima da camisa)', 'Os 6 tipos de jaqueta.', jaq.map(j => [m({ jaqueta: { tipo: j, cor: '#7a2e3b', cor2: '#e9e9e9' } }), j]), 2);
const baixos = ['calca', 'cargo', 'bermuda', 'moletom', 'jardineira'] as const;
folha('f13-baixo', '13 · Parte de baixo', 'Os 5 tipos de parte de baixo.', baixos.map(b => [m({ baixo: { tipo: b, cor: '#2f4f86' } }), b]), 2);
const calc = ['tenis', 'coturno', 'chinelo', 'cano', 'runner', 'molinha', 'descalco'] as const;
folha('f14-calcados', '14 · Calçados', 'Os 7 tipos de calçado.', calc.map(c => [m({ calcado: { tipo: c, cor: '#c0392b', sola: '#eeeae2' } }), c]), 2);
const chap = ['bone', 'bandana', 'quepe', 'capacete', 'touca', 'bucket', 'touca_listrada'] as const;
folha('f15-chapeus', '15 · Chapéus e bonés', 'Os 7 tipos.', chap.map(c => [m({ chapeu: { tipo: c, cor: '#1d1d1d', cor2: '#ffc93c' } }), c]), 5, true);
const pad = ['listras', 'listras_largas', 'gola', 'logo', 'numero', 'faixa', 'patchwork', 'tribal'] as const;
folha('f16-estampas', '16 · Estampas da roupa', 'As 8 estampas (as marcas são fictícias).', pad.map(p => [m({ topo: { tipo: 'camiseta', cor: '#2d3a5c', cor2: '#e9e9e9', padrao: p, logo: { marca: 'corre', cor: '#ffc93c' } } }), p]), 2);
folha('f17-acessorios', '17 · Corpo: corrente, relógio, anel, bolsa, gravata, barriga', 'Acessórios de corpo.', [
  [m({ corrente: 'ouro', espessura: 'grossa', pingente: true }), 'corrente de ouro grossa'], [m({ corrente: 'prata', espessura: 'fina' }), 'corrente de prata fina'], [m({ corrente: 'contas' }), 'colar de contas'],
  [m({ relogio: '#e2b64a', anel: '#e2b64a' }), 'relógio e anel'], [m({ bolsa: { tipo: 'transversal', cor: '#1d1d1d' } }), 'bolsa transversal'], [m({ bolsa: { tipo: 'pochete', cor: '#c0392b' } }), 'pochete'],
  [m({ topo: { tipo: 'camisa', cor: '#e9e9e9' }, gravata: '#7a2e3b' }), 'camisa e gravata'], [m({ barriga: true, idade: 'adulto' }), 'barriga']], 2);
(window as unknown as { pronto: boolean }).pronto = true;
