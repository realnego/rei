// Gera a página de teste do jogo para publicar no claude.ai (o link "O Corre: Recife (teste)").
// Lê a build de arquivo único (npm run build:single) e escreve dist-single/o-corre-teste.html sem
// o esqueleto do documento (doctype, html, head, body, charset e viewport): a página publicada
// recebe esse esqueleto do claude.ai. O título leva "(teste)" para não confundir com a oficial.
import { readFileSync, writeFileSync } from 'node:fs';

const entrada = 'dist-single/index.html';
const saida = 'dist-single/o-corre-teste.html';
let html = readFileSync(entrada, 'utf8');

const tirar = [
  /<!doctype html>\s*/i,
  /<html[^>]*>\s*/i,
  /<head>\s*/i,
  /<meta charset="[^"]*">\s*/i,
  /<meta name="viewport"[^>]*>\s*/i,
  /<\/head>\s*/i,
  /<body[^>]*>\s*/i,
  /\s*<\/body>/i,
  /\s*<\/html>\s*$/i,
];
for (const r of tirar) {
  if (!r.test(html)) throw new Error(`não achei ${r} em ${entrada}: a build mudou de formato`);
  html = html.replace(r, '');
}
const titulo = /<title>[^<]*<\/title>/;
if (!titulo.test(html.slice(0, 8000))) throw new Error('o <title> precisa estar nos primeiros 8 KB');
html = html.replace(titulo, '<title>O Corre: Recife (teste)</title>');

writeFileSync(saida, html);
console.log(`${saida} · ${(html.length / 1024).toFixed(0)} KB`);
