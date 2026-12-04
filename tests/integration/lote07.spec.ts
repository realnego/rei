// Playwright: lote 07 no jogo de verdade (build de arquivo único, offline). Casa montada nos três níveis de conforto,
// arrumação que sobrevive à recarga, Arrecife com legenda livre/editar/apagar/reagir, Marketplace com busca e compra
// única, Agenda com lembrete sem aviso dobrado, galeria na moldura, 360px sem rolagem lateral e save antigo.
// As capturas ficam em production/qa/evidence/lote07-*.png.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
const EV = 'production/qa/evidence';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = any;
test.use({ viewport: { width: 390, height: 844 } });

async function limpa(page: Page) {
  for (let i = 0; i < 30 && await page.locator('#ov.on').count(); i++) {
    if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as W).cAct('auto')); continue; }
    const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click();
  }
  await page.evaluate(() => document.querySelectorAll('.passagem,.capitulo').forEach(x => (x as HTMLElement).click()));
}
/** Sorte fixa por semente e nenhuma requisição fora do arquivo: o jogo tem que rodar offline. */
async function comeca(page: Page, sd = 707): Promise<{ errors: string[]; rede: string[] }> {
  const errors: string[] = [], rede: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, r => { rede.push(r.request().url()); return r.abort(); });
  await page.addInitScript(x => { let a = x >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, sd);
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  return { errors, rede };
}
async function passaMes(page: Page, n: number) {
  for (let m = 0; m < n; m++) {
    await limpa(page); await page.locator('[onclick="timeMenu()"]').first().click();
    const aviso = page.locator('#md button', { hasText: 'mesmo assim' }); if (await aviso.count()) await aviso.click();
    await page.getByText(/1 m[eê]s/).first().click(); await limpa(page);
  }
}
const fone = (page: Page, app: string | null) => page.evaluate(a => { const w = window as W; w.foneApp = a; w.openSheet(w.foneSheet); }, app);
const semRolagemLateral = (page: Page) => page.evaluate(() => { const md = document.querySelector('#md') as HTMLElement | null; return document.documentElement.scrollWidth <= window.innerWidth + 1 && (!md || md.scrollWidth <= md.clientWidth + 1); });

test('casa montada nos três níveis de conforto; arrumação e venda sobrevivem à recarga', async ({ page }) => {
  const { errors, rede } = await comeca(page);
  const bens = async () => { await page.evaluate(() => { const w = window as W; w.closeSheet && w.closeSheet(); w.gsub = 'bens'; w.go('grana'); }); await expect(page.locator('.casa05')).toBeVisible(); };
  const nivel = () => page.locator('.casa05 .cs-ref figcaption b').innerText();
  const foto = async (n: string) => { const c = page.locator('.cena-casa:visible').first(); await c.scrollIntoViewIfNeeded(); await c.screenshot({ path: `${EV}/lote07-casa-${n}-cena.png`, animations: 'disabled' });
    const f = page.locator('.casa05'); await f.screenshot({ path: `${EV}/lote07-casa-${n}-ficha.png`, animations: 'disabled' }); };
  // simples: só o básico do básico
  await page.evaluate(() => { const w = window as W, c = w.casaP(); c.mv = c.mv.filter((m: W) => ['cama', 'fogao'].includes(m.k)); c.ref = {}; w.s.cash = 400000; w.save(); });
  await bens(); expect(await nivel()).toBe('Simples'); await foto('simples');
  const cenaS = await page.locator('.cena-casa[role="img"]').first().getAttribute('aria-label');
  expect(cenaS).toMatch(/Cama/i); expect(cenaS).not.toMatch(/Sofá/i);
  // arrumada: kit da casa com sofá, mesa e TV
  await page.evaluate(() => { const w = window as W; for (const k of ['geladeira', 'sofa', 'tv', 'mesa', 'ventilador', 'guarda_roupa']) w.casaComprar(k, 2); w.casaReformar('pintura'); });
  await bens(); expect(await nivel()).toBe('Arrumada'); await foto('arrumada');
  // caprichada: casa própria, tudo de primeira e reformas no máximo
  await page.evaluate(() => { const w = window as W; w.s.houseOwned = true; for (const k of ['cama_casal', 'sofa', 'tv', 'ar', 'tapete', 'planta', 'abajur', 'estante', 'micro', 'maquina', 'chuveiro', 'videogame', 'caixa_som']) w.casaComprar(k, 3);
    for (let i = 0; i < 4; i++) for (const r of ['pintura', 'piso', 'decoracao', 'iluminacao']) w.casaReformar(r); });
  await bens(); expect(await nivel()).toBe('Caprichada'); await foto('caprichada');
  // arrumar: mexe um móvel e guarda outro; vende um terceiro
  await page.evaluate(() => (window as W).openSheet((window as W).casaArrumar)); await page.locator('#md button[aria-label^="Mover"]').first().click();
  await page.locator('#md').screenshot({ path: `${EV}/lote07-casa-arrumar.png` });
  await page.evaluate(() => { const w = window as W; w.casaGuardar('planta'); w.casaVender('abajur'); w.closeSheet(); });
  const antes = await page.evaluate(() => ({ lay: JSON.stringify((window as W).s.casa05.lay), mv: (window as W).s.casa05.mv.map((m: W) => m.k).sort().join() }));
  expect(antes.mv).not.toContain('abajur');
  await bens(); const cena0 = await page.locator('.cena-casa[role="img"]').first().getAttribute('aria-label');
  expect(cena0).not.toMatch(/Abajur/i);
  await page.reload(); await limpa(page); await bens();
  const depois = await page.evaluate(() => ({ lay: JSON.stringify((window as W).s.casa05.lay), mv: (window as W).s.casa05.mv.map((m: W) => m.k).sort().join() }));
  expect(depois).toEqual(antes); expect(await page.locator('.cena-casa[role="img"]').first().getAttribute('aria-label')).toBe(cena0);
  expect(rede).toEqual([]); expect(errors).toEqual([]);
});

test('Arrecife: legenda livre vira texto, editar, apagar e reação uma por pessoa', async ({ page }) => {
  const { errors, rede } = await comeca(page, 77);
  await passaMes(page, 4);
  await fone(page, null); await page.locator('#md').screenshot({ path: `${EV}/lote07-fone-inicio.png` });
  await page.locator('#md .fone-ic', { hasText: 'Arrecife' }).click(); await page.locator('#md .chipb').first().click();
  await page.locator('#rd-nova').fill('Fim de tarde no Marco Zero <b>com a família</b>, sem pressa.');
  await page.locator('#md button', { hasText: 'Revisar e postar' }).click(); await page.locator('#md button', { hasText: 'Postar' }).first().click();
  const meu = page.locator('#md .rd-post.meu').first(); await expect(meu.locator('.rd-t')).toContainText('<b>com a família</b>');
  expect(await meu.locator('.rd-t b').count()).toBe(0);
  await meu.locator('button', { hasText: 'Editar' }).click(); await page.locator('#md textarea[id^="rd-ed-"]').fill('Fim de tarde no Marco Zero com a família.');
  await page.locator('#md button', { hasText: 'Salvar' }).click(); await expect(page.locator('#md .rd-post.meu').first()).toContainText('(editado)');
  // reação: uma por pessoa por post; tocar de novo tira, tocar em outra troca
  const rb = page.locator('#md .rd-rb'); expect(await rb.count()).toBeGreaterThan(0);
  await rb.nth(0).click(); await expect(page.locator('#md .rd-rb').nth(0)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#md .rd-rb').nth(1).click(); await expect(page.locator('#md .rd-rb').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#md .rd-rb').nth(0)).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => Object.keys((window as W).s.social.rx || {}).length)).toBe(1);
  await page.locator('#md').screenshot({ path: `${EV}/lote07-arrecife.png` });
  const n0 = await page.evaluate(() => (window as W).s.social.posts.length);
  await page.locator('#md .rd-post.meu').first().locator('button', { hasText: 'Apagar' }).click(); await page.locator('#md .rd-del button', { hasText: 'Apagar' }).click();
  expect(await page.evaluate(() => (window as W).s.social.posts.length)).toBe(n0 - 1);
  // Mapas: o app leva pro mapa vivo
  await fone(page, null); await page.locator('#md .fone-ic', { hasText: 'Mapas' }).click(); await limpa(page);
  await page.screenshot({ path: `${EV}/lote07-mapas.png`, animations: 'disabled' });
  expect(rede).toEqual([]); expect(errors).toEqual([]);
});

test('Marketplace: busca sem acento e o mesmo anúncio só cobra uma vez', async ({ page }) => {
  const { errors, rede } = await comeca(page);
  await page.evaluate(() => { (window as W).s.cash = 500000; (window as W).save(); });
  await fone(page, 'marketplace'); await page.locator('#md').screenshot({ path: `${EV}/lote07-marketplace.png` });
  const nome = (await page.locator('#md #mkt-lista .cs-it b').first().innerText()).split(/\s+/)[0];
  const semAcento = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  await page.locator('#mkt-q').fill(semAcento); await expect(page.locator('#mkt-q')).toBeFocused();
  await expect(page.locator('#md #mkt-lista .cs-it').first()).toContainText(nome);
  const c0 = await page.evaluate(() => (window as W).s.cash);
  await page.locator('#md #mkt-lista button', { hasText: 'Comprar' }).first().click();
  const c1 = await page.evaluate(() => (window as W).s.cash); expect(c1).toBeLessThan(c0);
  const id = await page.evaluate(() => (window as W).s.mkt.ids[0]); await page.evaluate(i => (window as W).mktComprar(i), id);
  expect(await page.evaluate(() => (window as W).s.cash)).toBe(c1);
  expect(rede).toEqual([]); expect(errors).toEqual([]);
});

test('Agenda: lembrete pelo teclado, calendário e aviso na central sem duplicar', async ({ page }) => {
  const { errors, rede } = await comeca(page);
  await page.evaluate(() => { const w = window as W, s = w.s; s.partner = { n: 'Bia', g: 'f', age: 24, face: s.face, rel: 70, m: 0, stage: 'namorando', bday: (s.month + 2) % 12 };
    s.galDebt = 1800; s.galDue = s.month + 3; w.save(); });
  await fone(page, null); await page.locator('#md .fone-ic', { hasText: 'Agenda' }).click();
  await expect(page.locator('#md .ag-row', { hasText: 'Aniversário de Bia' })).toBeVisible();
  const lem = page.locator('#md .ag-lem[aria-label*="Galego"]'); await lem.focus(); await page.keyboard.press('Enter');
  await page.locator('#md .ag-lem[aria-label*="Galego"]').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#md .ag-lem[aria-label*="Galego"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#md .ag-lem[aria-label*="Galego"]')).toHaveAttribute('aria-label', /1 mês antes/);
  await page.locator('#md').screenshot({ path: `${EV}/lote07-agenda-proximos.png` });
  await page.locator('#md .chipb', { hasText: 'Calendário' }).click(); await page.locator('#md .ag-dia').nth(3).focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#md .ag-dia').nth(3)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#md').screenshot({ path: `${EV}/lote07-agenda-calendario.png` });
  // um mês antes: o lembrete aparece; no mês: só o aviso normal (uma linha)
  const linhas = (t: string) => t.split(/\n/).filter(l => /Galego/.test(l));
  await page.evaluate(() => { const w = window as W; w.s.month = w.s.galDue - 1; w.closeSheet(); w.openSheet(w.centralSheet); });
  expect(linhas(await page.locator('#md').innerText()).some(l => /Mês que vem/.test(l))).toBe(true);
  await page.evaluate(() => { const w = window as W, s = w.s; s.month = s.galDue; s.agenda07.lem['galego@' + s.galDue] = 0; w.closeSheet(); w.openSheet(w.centralSheet); });
  expect(linhas(await page.locator('#md').innerText())).toHaveLength(1);
  expect(rede).toEqual([]); expect(errors).toEqual([]);
});

test('360px: telas do lote 07 sem rolagem lateral, galeria na moldura sem cortar rosto', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const { errors, rede } = await comeca(page);
  await page.evaluate(() => { const w = window as W, G = w.__p3.G2(), eu = G.p[G.eu]; const ps = Object.values(G.p).filter((p: W) => p.id !== G.eu && p.status !== 'morto') as W[];
    if (ps[0]) { ps[0].protag = { ger: 1 }; ps[0].status = 'morto'; ps[0].morte = w.s.month - 30; } if (ps[1]) ps[1].protag = { ger: 2 }; eu.protag = { ger: 3 }; });
  for (const app of [null, 'rede', 'marketplace', 'agenda', 'galeria']) { await fone(page, app); expect(await semRolagemLateral(page), String(app)).toBe(true); }
  await page.evaluate(() => { const w = window as W; w.closeSheet(); w.openSheet(w.albumSheet); });
  const g = page.locator('#md .gen07'); await g.scrollIntoViewIfNeeded(); await g.screenshot({ path: `${EV}/lote07-galeria.png` });
  const box = (await g.boundingBox())!; expect(Math.abs(box.width / box.height - 4 / 3)).toBeLessThan(0.02);
  const vao = (await page.locator('#md .gen07-in').boundingBox())!;
  for (const r of await page.locator('#md .gen07 .gen-mold').all()) { const b = (await r.boundingBox())!; expect(b.y).toBeGreaterThanOrEqual(vao.y - 1); expect(b.y + b.height).toBeLessThanOrEqual(vao.y + vao.height + 1); }
  expect(await semRolagemLateral(page)).toBe(true);
  await page.evaluate(() => { const w = window as W; w.closeSheet(); w.gsub = 'bens'; w.go('grana'); }); expect(await semRolagemLateral(page)).toBe(true);
  expect(rede).toEqual([]); expect(errors).toEqual([]);
});

test('save antigo sem os campos do lote 07 abre e funciona', async ({ page }) => {
  const { errors } = await comeca(page);
  await page.evaluate(() => { const w = window as W, s = w.s; delete s.agenda07; delete s.mkt; if (s.casa05) delete s.casa05.lay;
    if (s.social) { delete s.social.rx; delete s.social.feitos; for (const p of s.social.posts || []) { delete p.id; delete p.ed; delete p.livre; } } w.save(); });
  await page.reload(); await limpa(page);
  for (const app of ['agenda', 'rede', 'marketplace']) { await fone(page, app); await expect(page.locator('#md .fone05')).toBeVisible(); }
  await page.evaluate(() => { const w = window as W; w.closeSheet(); w.gsub = 'bens'; w.go('grana'); }); await expect(page.locator('.casa05')).toBeVisible();
  expect(await page.evaluate(() => (window as W).s.casa05.lay)).toBeUndefined();
  expect(errors).toEqual([]);
});
