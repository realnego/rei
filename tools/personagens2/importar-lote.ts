// Importador de lotes do motor de personagens v2 (docs/arte/motor-personagens-v2.md).
//
//   node tools/personagens2/importar-lote.ts <pasta-do-lote>            confere e mostra o relatório (não muda nada)
//   node tools/personagens2/importar-lote.ts <pasta-do-lote> --aplicar  copia, otimiza e registra no manifesto
//   ... --aplicar --estado=teste                                        idem, marcando o lote como de teste
//
// A pasta tem lote.json e os PNGs mestres (1024×1536). Para cada imagem: tira o fundo verde, deixa o
// alfa binário, mede (transparência, borda, cinza, grade), reduz por bloco pra resolução do jogo e
// grava em assets/personagens2/jogo/. O mestre vai pra assets/personagens2/mestres/<lote>/ (fora do build).
// Só observa e relata: o dono do lote decide o que refazer.
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { tirarVerde, binarizarAlfa, reduzirPorBloco, analisar, type Raw } from '../../src/arte/v2/imagem.ts';
import { conferirManifesto, type Manifesto, type Corpo, type Item } from '../../src/arte/v2/regras.ts';

const RAIZ = resolve(import.meta.dirname, '../..'), P2 = join(RAIZ, 'assets/personagens2'), MAN = join(P2, 'manifesto.json');
const [pasta, ...flags] = process.argv.slice(2);
if (!pasta) { console.log('uso: node tools/personagens2/importar-lote.ts <pasta-do-lote> [--aplicar]'); process.exit(1); }
const aplicar = flags.includes('--aplicar');
// --patch: pacote de correção parcial (ex.: 04F). Só os PNGs que vieram são reprocessados e gravados no mesmo
// caminho do jogo; o que não veio fica como está, e o manifesto não é tocado (preserva os metadados mais recentes).
const patch = flags.includes('--patch');
// --estado=teste marca tudo o que entrar neste lote (corpo e peça) com esse estado
const estadoLote = flags.find(f => f.startsWith('--estado='))?.slice(9) as Corpo['estado'] | undefined;
const L = JSON.parse(readFileSync(join(pasta, 'lote.json'), 'utf8')) as { lote: string; autor?: string; corpos?: (Corpo & { id: string })[]; itens?: (Item & { id: string })[] };
const M = JSON.parse(readFileSync(MAN, 'utf8')) as Manifesto;
const G = M.grade, TW = M.tela_mestre.largura, TH = M.tela_mestre.altura;
const lote = (L.lote || basename(pasta)).replace(/[^a-z0-9_-]/gi, '_');

/** Cada arquivo do lote → [pasta de destino no jogo, tingível?]. */
const destinos = new Map<string, { dest: string; tinge: boolean }>();
const marcar = (arq: string | undefined, sub: string, tinge = false) => { if (!arq) return; const a = destinos.get(arq); destinos.set(arq, { dest: `${sub}/${basename(arq)}`, tinge: tinge || !!a?.tinge }); };
for (const c of L.corpos ?? []) { marcar(c.arquivo, `corpos/${c.id}`, !!c.tinta?.length); (c.tinta ?? []).forEach(t => marcar(t.mascara, `corpos/${c.id}`)); Object.values(c.mascaras ?? {}).forEach(a => marcar(a, `corpos/${c.id}`)); }
for (const it of L.itens ?? []) {
  const sub = `itens/${it.slot}/${it.id}`;
  for (const p of it.partes) { Object.values(p.arquivos).forEach(a => marcar(a, sub, !!p.tinta?.length)); (p.tinta ?? []).forEach(t => marcar(t.mascara, sub)); Object.values(p.expr ?? {}).forEach(e => Object.values(e).forEach(a => marcar(a, sub, !!p.tinta?.length))); }
  (it.recorta ?? []).forEach(r => marcar(r.mascara, sub));
}

const linhas: string[] = [`# Relatório do lote ${lote}`, '', `Origem: ${resolve(pasta)}${L.autor ? ` · autor: ${L.autor}` : ''} · ${new Date().toISOString().slice(0, 10)}`, '', '| arquivo | tamanho | ocupa (x,y,l,a) | meio-transparente | verde | cinza | na grade 4px | cores | observações |', '|---|---|---|---|---|---|---|---|---|'];
let graves = 0; const gravar: (() => Promise<unknown>)[] = [];
for (const [arq, { dest, tinge }] of destinos) {
  const origem = join(pasta, arq); const obs: string[] = [];
  if (!existsSync(origem)) { if (patch) { destinos.delete(arq); continue; } linhas.push(`| ${arq} | — | — | — | — | — | — | — | **arquivo não encontrado** |`); graves++; continue; }
  const { data, info } = await sharp(origem).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let img: Raw = { w: info.width, h: info.height, d: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length) };
  if (img.w !== TW || img.h !== TH) { obs.push(`**tamanho ${img.w}×${img.h}, o certo é ${TW}×${TH}**`); graves++; }
  const a0 = analisar(img, G);
  if (a0.verdes > 0) { img = tirarVerde(img); obs.push('fundo verde removido'); }
  if (a0.fracSemi > 0.02) obs.push(`${Math.round(a0.fracSemi * 100)}% meio-transparente (vira 0 ou 255)`);
  img = binarizarAlfa(img);
  const a = analisar(img, G);
  if (!a.caixa) { obs.push('**imagem vazia**'); graves++; }
  if (a.encostaBorda) obs.push('encosta na borda da tela');
  if (tinge && a.fracCinza < 0.9) obs.push(`**peça tingível com cor (${Math.round(a.fracCinza * 100)}% cinza): o jogo pinta por luminância, a cor original some**`);
  if (a.fracBlocosLisos < 0.6) obs.push(`só ${Math.round(a.fracBlocosLisos * 100)}% dos blocos 4×4 lisos: fora da grade, a redução pode perder detalhe`);
  const cx = a.caixa ? `${a.caixa.x},${a.caixa.y},${a.caixa.w},${a.caixa.h}` : '—';
  linhas.push(`| ${arq} | ${img.w}×${img.h} | ${cx} | ${Math.round(a0.fracSemi * 100)}% | ${a0.verdes ? 'sim' : 'não'} | ${Math.round(a.fracCinza * 100)}% | ${Math.round(a.fracBlocosLisos * 100)}% | ${a.cores} | ${obs.join('; ') || 'ok'} |`);
  if (img.w === TW && img.h === TH) {
    const r = reduzirPorBloco(img, G), out = join(P2, 'jogo', dest);
    gravar.push(async () => { mkdirSync(dirname(out), { recursive: true }); await sharp(Buffer.from(r.d.buffer, r.d.byteOffset, r.d.length), { raw: { width: r.w, height: r.h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out);
      const m = join(P2, 'mestres', lote, arq); mkdirSync(dirname(m), { recursive: true }); copyFileSync(origem, m); });
  }
}
// reescreve os caminhos do lote pros caminhos do jogo e junta no manifesto
const caminho = (a?: string) => (a ? (destinos.get(a)?.dest ?? a) : a);
const novo = structuredClone(M);
if (!patch) for (const c of L.corpos ?? []) { const { id, ...resto } = c; novo.corpos[id] = { ...resto, ...(estadoLote ? { estado: estadoLote } : {}), arquivo: caminho(c.arquivo)!, tinta: c.tinta?.map(t => ({ ...t, mascara: caminho(t.mascara) })), mascaras: Object.fromEntries(Object.entries(c.mascaras ?? {}).map(([k, v]) => [k, caminho(v)!])) }; }
if (!patch) for (const it of L.itens ?? []) {
  const { id, ...resto } = it;
  novo.itens[id] = { ...resto, ...(estadoLote ? { estado: estadoLote } : {}), partes: it.partes.map(p => ({ ...p, arquivos: Object.fromEntries(Object.entries(p.arquivos).map(([k, v]) => [k, caminho(v)!])), tinta: p.tinta?.map(t => ({ ...t, mascara: caminho(t.mascara) })),
    expr: p.expr ? Object.fromEntries(Object.entries(p.expr).map(([e, m]) => [e, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, caminho(v)!]))])) : undefined })),
    recorta: it.recorta?.map(r => ({ ...r, mascara: caminho(r.mascara)! })) };
}
const problemas = conferirManifesto(novo, a => [...destinos.values()].some(d => d.dest === a) || existsSync(join(P2, 'jogo', a)));
linhas.push('', `## Conferência do manifesto${problemas.length ? '' : ': ok'}`, ...problemas.map(p => '- ' + p));
linhas.push('', `${(L.corpos ?? []).length} corpo(s), ${(L.itens ?? []).length} item(ns), ${destinos.size} imagem(ns). ${graves ? `**${graves} problema(s) grave(s).**` : ''}`, aplicar ? 'Aplicado: imagens otimizadas em assets/personagens2/jogo/, mestres em assets/personagens2/mestres/, manifesto atualizado.' : 'Só conferência: rode de novo com --aplicar pra importar.');
const rel = join(P2, 'lotes', lote, 'relatorio.md'); mkdirSync(dirname(rel), { recursive: true }); writeFileSync(rel, linhas.join('\n') + '\n');
if (patch && aplicar && !graves) {
  // confere que cada imagem trocada é mesmo um arquivo que o manifesto usa (mesmo caminho)
  const usados = new Set<string>(); for (const it of Object.values(M.itens)) for (const p of it.partes) { Object.values(p.arquivos).forEach(a => usados.add(a)); (p.tinta ?? []).forEach(t => t.mascara && usados.add(t.mascara)); } for (const it of Object.values(M.itens)) (it.recorta ?? []).forEach(r => usados.add(r.mascara));
  const fora = [...destinos.values()].map(d => d.dest).filter(d => !usados.has(d));
  if (fora.length) { console.log('patch recusado: imagens que o manifesto não usa: ' + fora.join(', ')); process.exit(1); }
  for (const g of gravar) await g(); copyFileSync(join(pasta, 'lote.json'), join(P2, 'lotes', lote, 'lote.json'));
} else if (aplicar && !graves) { for (const g of gravar) await g(); writeFileSync(MAN, JSON.stringify(novo, null, 1) + '\n'); copyFileSync(join(pasta, 'lote.json'), join(P2, 'lotes', lote, 'lote.json')); }
console.log(linhas.join('\n'));
if (aplicar && graves) { console.log('\nNada foi registrado no manifesto: corrija os problemas graves e rode de novo.'); process.exit(2); }
