// Bancada do desenhista (só desenvolvimento): uma turma sorteada como o jogo sorteia, com o
// corpo e o retrato de cada um, e o tempo de desenho. ?seed=N muda a turma.
import { pessoaURL } from '../../src/arte/desenho/jogo';
import { sorteio } from '../../src/arte/desenho/pincel';
import type { RostoDoJogo } from '../../src/arte/desenho/aparencia';

const area = document.getElementById('area')!;
const semente = new URLSearchParams(location.search).get('seed') ?? '1';
const rnd = sorteio('turma' + semente);
const R = (n: number) => Math.floor(rnd() * n);
const ACC = ['glasses', 'earring', 'cap', 'chain', 'shades', 'bandana', 'tie', 'scar'];
const turma: RostoDoJogo[] = [];
for (let i = 0; i < 16; i++) {
  const g = rnd() < 0.5 ? 'm' : 'f', old = rnd() < 0.18;
  const f: RostoDoJogo = { g, sk: R(6), hc: R(5), hs: R(9), ey: R(2), mo: R(4), bd: g === 'm' && rnd() < 0.4 ? 1 + R(3) : 0, brow: 0, old, acc: rnd() < 0.35 ? [ACC[R(ACC.length)]] : [], sh: R(10), bg: R(10) };
  if (i === 14) f.kidA = 6;
  if (i === 15) { f.acc = ['cop', 'copcap']; f.g = 'm'; }
  if (i === 13) f.acc = ['doc'];
  turma.push(f);
}
const fundo = (x: CanvasRenderingContext2D) => { x.fillStyle = '#3a3f52'; x.fillRect(0, 0, 96, 96); };
const t0 = performance.now();
for (const f of turma) {
  const fig = document.createElement('figure');
  const corpo = new Image(); corpo.src = pessoaURL(f, 'b', 192, 448, fundo, 'x'); corpo.width = 144; corpo.height = 336;
  const ret = new Image(); ret.src = pessoaURL(f, 'p', 192, 448, fundo, 'x'); ret.width = 72; ret.height = 72;
  corpo.style.imageRendering = ret.style.imageRendering = 'pixelated';
  fig.append(corpo, ret);
  area.append(fig);
}
const ms = (performance.now() - t0) / turma.length;
const cap = document.createElement('p'); cap.textContent = `${ms.toFixed(0)} ms por pessoa (corpo + retrato)`; cap.id = 'tempo';
document.body.append(cap);
(window as unknown as { pronto: boolean }).pronto = true;

// ?perfil=1: quanto tempo cada etapa leva, numa pessoa
import { desenharGrande, AMOSTRA, LARG, ALT } from '../../src/arte/desenho/pessoa';
import { reduzir, quantizar, contornar } from '../../src/arte/desenho/pincel';
if (new URLSearchParams(location.search).get('perfil')) {
  const t: Record<string, number> = { grande: 0, reduzir: 0, quantizar: 0, contornar: 0 };
  for (let i = 0; i < 10; i++) {
    let a = performance.now(); const g = desenharGrande({ ...AMOSTRA, semente: 'p' + i }); t.grande += performance.now() - a;
    a = performance.now(); const d = reduzir(g, LARG, ALT); t.reduzir += performance.now() - a;
    a = performance.now(); quantizar(d, 40); t.quantizar += performance.now() - a;
    a = performance.now(); contornar(d, 0.55); t.contornar += performance.now() - a;
  }
  document.getElementById('tempo')!.textContent = Object.entries(t).map(([k, v]) => `${k} ${(v / 10).toFixed(1)}ms`).join(' · ');
}

// ?roupas=1: roupas montadas com o catálogo (inspiradas nas referências do dono)
import { guardaRoupaInicial, guardar, tirar, vestir, visualDe } from '../../src/game/equipamento';
if (new URLSearchParams(location.search).get('roupas')) {
  area.innerHTML = '';
  const looks: [string, string[], string[]?][] = [
    ['listrada + estampada', ['camiseta_listrada', 'bermuda_estampada', 'cano_alto_branco', 'oculos_quadrado', 'colar_contas', 'relogio_digital']],
    ['couro + moletom vermelho', ['camiseta_branca', 'couro_preta', 'calca_ciclone', 'runner_bolha', 'corrente_prata']],
    ['capuz + cargo', ['camiseta_ciclone', 'moletom_capuz', 'cargo_bege', 'molinha', 'bone_senway']],
    ['time + bucket', ['camisa_inglesa', 'bermuda_bege', 'tenis_branco', 'bucket_azul', 'bolsa_preta', 'relogio_prata']],
    ['college + faixa', ['camiseta_listrada', 'college_vermelha', 'moletom_faixa', 'runner_bolha', 'corrente_ouro_cruz', 'oculos_escuro', 'bolsa_ciclone']],
    ['jardineira', ['camiseta_branca', 'moletom_azul', 'jardineira', 'tenis_branco', 'touca_listrada', 'anel_ouro']],
    ['sem camisa', ['jeans_claro', 'cano_alto_branco', 'bandana_vermelha', 'corrente_ouro_cruz', 'relogio_ouro'], ['camisa']],
    ['basquete', ['camiseta_branca', 'college_vermelha', 'short_basquete', 'cano_alto_preto', 'bone_preto']],
    ['tribal + capuz', ['camiseta_preta', 'moletom_capuz', 'jeans_preto', 'molinha', 'bone_preto', 'bolsa_preta']],
    ['corta-vento', ['camiseta_branca', 'cortavento_azul', 'jeans_largo', 'tenis_branco', 'corrente_prata']],
    ['puffer + pochete', ['camiseta_senway', 'puffer_preta', 'moletom_faixa', 'molinha', 'bone_preto', 'pochete_senway']],
    ['regata 23', ['regata_basquete', 'short_basquete', 'cano_alto_branco', 'oculos_quadrado', 'anel_prata']],
  ];
  const peles = [3, 4, 1, 2, 5, 3, 4, 2, 1, 3, 4, 2];
  looks.forEach(([nome, ids, tira], k) => {
    let g = guardaRoupaInicial();
    for (const id of ids) g = vestir(guardar(g, id), id);
    for (const sl of tira ?? []) g = tirar(g, sl as never);
    const f: RostoDoJogo = { g: 'm', sk: peles[k], hc: 0, mo: k % 4, bd: k % 3 === 0 ? 1 : 0, acc: [], sh: k % 10, bg: k % 10, roupa: visualDe(g) };
    const fig = document.createElement('figure');
    const corpo = new Image(); corpo.src = pessoaURL(f, 'b', 192, 448, fundo, 'x'); corpo.width = 144; corpo.height = 336; corpo.style.imageRendering = 'pixelated';
    const cap = document.createElement('figcaption'); cap.textContent = nome;
    fig.append(corpo, cap); area.append(fig);
  });
}

// ?icones=1: todos os ícones do catálogo e os itens da mochila
import { iconeURL } from '../../src/arte/icones';
import { ITENS } from '../../src/game/equipamento';
if (new URLSearchParams(location.search).get('icones')) {
  area.innerHTML = '';
  area.style.background = '#cfccc4'; area.style.padding = '12px'; area.style.gap = '6px';
  const extras = [{ forma: 'mochila', cor: '#2b4a7a' }, { forma: 'colete', cor: '#3b4a3a' }, { forma: 'kit', cor: '#fff' }, { forma: 'granada', cor: '#4f5d3a' }, { forma: 'caixa', cor: '#c9a26c' }];
  for (const [ic, nome, marca] of [...ITENS.map(i => [i.icone, i.nome, i.marca] as const), ...extras.map(e => [e, e.forma, ''] as const)]) {
    const f = document.createElement('figure'); f.style.width = '84px'; f.style.textAlign = 'center';
    const im = new Image(); im.src = iconeURL(ic, marca); im.width = 72; im.height = 72;
    const c = document.createElement('figcaption'); c.textContent = nome; c.style.fontSize = '9px'; c.style.color = '#222';
    f.append(im, c); area.append(f);
  }
}
