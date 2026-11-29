// Pergunta ao próprio motor (src/arte/modular/encaixe.ts, servido pelo `npx vite`) onde cada peça
// de exemplo vai em cada corpo, e grava em JSON. Uso: node posicoes.cjs <url do vite> <saida.json>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [url, saida] = process.argv.slice(2);
const EXEMPLOS = { masc_adulto: ['gdr-03-05', 'bib-03-03', 'bib-05-02'], fem_adulto: ['spr-03-02', 'bib-03-09', 'bib-05-02'] };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(url + '/tools/laboratorio/?grade=nada');
  const r = await p.evaluate(async EX => {
    const m = await import('/src/arte/modular/encaixe.ts');
    const out = {};
    for (const [corpo, ids] of Object.entries(EX)) out[corpo] = { corpo: m.CORPOS[corpo], pecas: m.montar(corpo, ids).filter(x => x.categoria !== 'corpo') };
    return out;
  }, EXEMPLOS);
  require('fs').writeFileSync(saida, JSON.stringify(r, null, 1)); await b.close();
  console.log(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.pecas.map(x => x.id + ' ' + x.lugar.y.toFixed(0) + '+' + x.lugar.h.toFixed(0))])));
})();
