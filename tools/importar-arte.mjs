// Importa a imagem de um personagem (gerada fora, no estilo do guia design/arte/guia-personagens.md)
// para o jogo: tira o fundo liso, corta, reduz para o tamanho real do pixel do jogo, limita a paleta,
// acha a cabeça e registra em data/arte_personagens.json e assets/provenance.yaml.
//
//   node tools/importar-arte.mjs <imagem> <id> [opções]
//     --tipo fixo|banco       fixo: um personagem certo (biel, barbosa, chefe_CM, ...); banco: rosto
//                             sorteado para família e jogador (padrão: fixo)
//     --sexo m|f --idade jovem|adulto|velho --pele 0-5 --jogador    (para o banco)
//     --altura 210            altura do corpo em pixels do jogo (cabe na caixa 96×224)
//     --cores 48              cores da paleta final
//     --tolerancia 60         quanto uma cor pode diferir do fundo e ainda ser fundo (0–441)
//     --fundo auto|nenhum     auto: tira o fundo liso ligado às bordas; nenhum: a imagem já é transparente
//     --cabeca x,y,l,a        caixa da cabeça à mão, em pixels do jogo (senão é estimada)
//     --origem ai|you|cc0|licensed --ferramenta "<nome>"   (ai: gerada por IA, com a ferramenta)
//     --previa <arquivo.png>  também salva uma prévia ampliada 4× para conferir
//     --raiz <pasta>          onde ficam data/ e assets/ (padrão: a pasta atual)
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** A caixa do corpo no jogo, em pixels do jogo (o desenho por código usa a mesma). */
export const CAIXA = { largura: 96, altura: 224 };

/**
 * Processa a imagem e devolve o PNG final e o que foi medido. Não grava nada.
 * @param {Buffer|string} entrada
 * @param {{altura?:number,cores?:number,tolerancia?:number,fundo?:'auto'|'nenhum',cabeca?:number[]}} op
 */
export async function processar(entrada, op = {}) {
  const altura = op.altura ?? 210, cores = op.cores ?? 48, tol = op.tolerancia ?? 60;
  const { data, info } = await sharp(entrada).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, px = new Uint8Array(data);

  // 1. fundo: a cor mediana das bordas, apagada por preenchimento a partir das bordas
  let corFundo = null;
  if ((op.fundo ?? 'auto') === 'auto') {
    const borda = [];
    for (let x = 0; x < W; x++) borda.push(x, (H - 1) * W + x);
    for (let y = 0; y < H; y++) borda.push(y * W, y * W + W - 1);
    const med = c => { const v = borda.map(i => px[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
    corFundo = [med(0), med(1), med(2)];
    const perto = i => {
      const dr = px[i * 4] - corFundo[0], dg = px[i * 4 + 1] - corFundo[1], db = px[i * 4 + 2] - corFundo[2];
      return dr * dr + dg * dg + db * db <= tol * tol;
    };
    const visto = new Uint8Array(W * H), pilha = [];
    for (const i of borda) if (!visto[i] && perto(i)) { visto[i] = 1; pilha.push(i); }
    while (pilha.length) {
      const i = pilha.pop(); px[i * 4 + 3] = 0;
      const x = i % W, y = (i / W) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1])
        if (j >= 0 && !visto[j] && perto(j)) { visto[j] = 1; pilha.push(j); }
    }
    // a franja: pixel opaco encostado no fundo e quase da cor do fundo também sai (contorno verde do chroma)
    for (let i = 0; i < W * H; i++) if (px[i * 4 + 3] && !visto[i]) {
      const dr = px[i * 4] - corFundo[0], dg = px[i * 4 + 1] - corFundo[1], db = px[i * 4 + 2] - corFundo[2];
      if (dr * dr + dg * dg + db * db <= (tol * 1.6) ** 2) {
        const x = i % W, y = (i / W) | 0;
        if ((x > 0 && !px[(i - 1) * 4 + 3]) || (x < W - 1 && !px[(i + 1) * 4 + 3]) || (y > 0 && !px[(i - W) * 4 + 3]) || (y < H - 1 && !px[(i + W) * 4 + 3])) px[i * 4 + 3] = 0;
      }
    }
  }

  // 2. corta no que sobrou
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 127) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) throw new Error('a imagem ficou vazia depois de tirar o fundo: aumente a tolerância ou use --fundo nenhum');
  const fundoSobrou = corFundo && x0 === 0 && y0 === 0 && x1 === W - 1 && y1 === H - 1;

  // 3. reduz para a altura do jogo (cabendo na caixa) e limita a paleta, com transparência binária
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const escala = Math.min(altura / ch, CAIXA.largura / cw, CAIXA.altura / ch);
  const lo = Math.max(1, Math.round(cw * escala)), ao = Math.max(1, Math.round(ch * escala));
  const reduzido = await sharp(Buffer.from(px), { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: x0, top: y0, width: cw, height: ch })
    .resize(lo, ao, { kernel: 'lanczos3' })
    .raw().toBuffer();
  for (let i = 3; i < reduzido.length; i += 4) reduzido[i] = reduzido[i] > 127 ? 255 : 0;
  const png = await sharp(reduzido, { raw: { width: lo, height: ao, channels: 4 } })
    .png({ palette: true, colors: cores, dither: 0, effort: 10 }).toBuffer();

  // 4. a cabeça: da primeira linha com pixel, 1/6.5 da altura, na largura que ela ocupa ali
  let cabeca = op.cabeca;
  if (!cabeca) {
    const { data: q } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let topo = ao; for (let y = 0; y < ao && topo === ao; y++) for (let x = 0; x < lo; x++) if (q[(y * lo + x) * 4 + 3]) { topo = y; break; }
    const ah = Math.max(8, Math.round(ao / 6.5));
    let cx0 = lo, cx1 = -1;
    // a largura vem só dos 3/4 de cima da faixa: embaixo dela já pode começar o ombro
    for (let y = topo; y < Math.min(ao, topo + Math.round(ah * 0.75)); y++) for (let x = 0; x < lo; x++) if (q[(y * lo + x) * 4 + 3]) { if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; }
    cabeca = [cx0, topo, Math.max(1, cx1 - cx0 + 1), ah];
  }
  return { png, largura: lo, altura: ao, cabeca, corFundo, fundoSobrou };
}

function args(v) {
  const o = { _: [] };
  for (let i = 0; i < v.length; i++) {
    if (v[i].startsWith('--')) { const k = v[i].slice(2); o[k] = v[i + 1] && !v[i + 1].startsWith('--') ? v[++i] : true; }
    else o._.push(v[i]);
  }
  return o;
}

async function principal() {
  const a = args(process.argv.slice(2));
  const [img, id] = a._;
  if (!img || !id || !/^[a-z0-9_]+$/.test(id)) {
    console.error('uso: node tools/importar-arte.mjs <imagem> <id em minúsculas_com_sublinhado> [--tipo banco --sexo m --idade jovem --pele 3 --jogador] [--previa x.png]');
    process.exit(2);
  }
  const raiz = a.raiz || '.';
  const r = await processar(readFileSync(img), {
    altura: a.altura ? +a.altura : undefined, cores: a.cores ? +a.cores : undefined,
    tolerancia: a.tolerancia ? +a.tolerancia : undefined, fundo: a.fundo,
    cabeca: a.cabeca ? String(a.cabeca).split(',').map(Number) : undefined,
  });
  const pasta = join(raiz, 'assets/personagens');
  mkdirSync(pasta, { recursive: true });
  const arquivo = `${id}.png`;
  writeFileSync(join(pasta, arquivo), r.png);

  const regPath = join(raiz, 'data/arte_personagens.json');
  mkdirSync(join(raiz, 'data'), { recursive: true });
  const reg = existsSync(regPath) ? JSON.parse(readFileSync(regPath, 'utf8')) : { personagens: {} };
  const e = { arquivo, tipo: a.tipo === 'banco' ? 'banco' : 'fixo', largura: r.largura, altura: r.altura, cabeca: r.cabeca };
  if (e.tipo === 'banco') {
    if (a.sexo) e.sexo = a.sexo; if (a.idade) e.idade = a.idade;
    if (a.pele != null) e.pele = +a.pele; if (a.jogador) e.jogador = true;
  }
  reg.personagens[id] = e;
  const linhas = Object.entries(reg.personagens).sort(([x], [y]) => x.localeCompare(y)).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  writeFileSync(regPath, `{\n  "personagens": {\n${linhas.join(',\n')}\n  }\n}\n`);

  // assets/provenance.yaml: uma entrada por arquivo, caminho a partir da raiz do jogo
  const provPath = join(raiz, 'assets/provenance.yaml');
  const sha = createHash('sha256').update(r.png).digest('hex');
  const caminho = `assets/personagens/${arquivo}`;
  const entrada = `- path: ${caminho}\n  sha256: ${sha}\n  origin: ${a.origem || 'unknown'}\n` +
    (a.ferramenta ? `  tool: ${JSON.stringify(String(a.ferramenta))}\n` : '') +
    `  source: ${JSON.stringify(img.split('/').pop())}\n`;
  let prov = existsSync(provPath) ? readFileSync(provPath, 'utf8') : '';
  const re = new RegExp(`- path: ${caminho.replace(/[.]/g, '\\.')}\\n(?:  .*\\n)*`);
  prov = re.test(prov) ? prov.replace(re, entrada) : prov.replace(/\s*$/, '\n') + entrada;
  writeFileSync(provPath, prov);

  if (a.previa) await sharp(r.png).resize(r.largura * 4, r.altura * 4, { kernel: 'nearest' }).png().toFile(String(a.previa));
  console.log(`personagem\t${id}\t${e.tipo}\t${r.largura}x${r.altura}\tcabeça ${r.cabeca.join(',')}\tfundo ${r.corFundo ? r.corFundo.join(',') : 'nenhum'}`);
  if (r.fundoSobrou) console.log('aviso\to fundo não saiu (a imagem inteira ficou opaca): gere com fundo liso de uma cor só, ou aumente --tolerancia');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) principal().catch(e => { console.error(e.message); process.exit(1); });
