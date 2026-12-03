// Playwright: lote 05, prioridade 3. Save antigo (sem casa por dentro nem celular) abre, ganha o básico e funciona;
// o celular posta e o marketplace vende; e uma vida longa com troca de geração não duplica nada nem incha o save.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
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
/** Fixa a sorte, pra vida longa se repetir igual em toda rodada. */
async function pin(page: Page, seed: number): Promise<void> {
  await page.addInitScript(sd => { let a = sd >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
}
async function comeca(page: Page) { await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page); }

test('save antigo ganha a casa por dentro e o celular funciona offline', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await comeca(page);
  await page.evaluate(() => { const w = window as W; delete w.s.casa05; delete w.s.social; w.s.cash = 20000; w.save(); });
  await page.reload(); await limpa(page);
  await page.evaluate(() => { const w = window as W; w.gsub = 'bens'; w.go('grana'); });
  await expect(page.locator('.casa05')).toBeVisible();
  expect(await page.evaluate(() => (window as W).s.casa05.mv.length)).toBe(8);
  // reforma e compra mudam o conforto
  const c0 = await page.evaluate(() => Number(document.querySelector('.cs-cf b')!.textContent!.replace(/\D/g, '')));
  await page.evaluate(() => { const w = window as W; w.casaReformar('pintura'); w.casaComprar('sofa', 2); });
  const c1 = await page.evaluate(() => Number(document.querySelector('.cs-cf b')!.textContent!.replace(/\D/g, '')));
  expect(c1).toBeGreaterThan(c0);
  // celular: home, post na rede, limite do mês, marketplace
  await page.evaluate(() => { const w = window as W; w.foneApp = null; w.openSheet(w.foneSheet); });
  await expect(page.locator('#md .fone-ic')).toHaveCount(10);
  await page.locator('#md .fone-ic', { hasText: 'Arrecife' }).click();
  for (let i = 0; i < 2; i++) { await page.locator('#md .chipb').first().click(); await page.locator('#md .rd-leg').first().click(); }
  await expect(page.locator('#md .rd-comp')).toContainText('já postou');
  expect(await page.evaluate(() => (window as W).s.social.posts.length)).toBe(2);
  const rep0 = await page.evaluate(() => (window as W).s.rep);
  await page.evaluate(() => { const w = window as W; w.foneApp = 'marketplace'; w.openSheet(w.foneSheet); });
  await page.locator('#md .chipb', { hasText: 'Anunciar' }).click(); // lote 07: comprar e anunciar viraram abas
  await page.locator('#md .cs-bt button', { hasText: 'Vender' }).first().click();
  expect(await page.evaluate(() => (window as W).s.rep)).toBe(rep0);
  expect(errors).toEqual([]);
});

test('vida longa com troca de geração: nada duplicado, save cresce devagar e recarrega igual', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await pin(page, 505); await comeca(page);
  await page.evaluate(() => { const s = (window as W).s; s.partner = { n: 'Bruna', g: 'f', age: 22, face: s.face, rel: 70, married: true, liveIn: true, m: 0, stage: 'casado' }; s.cash = 50000; });
  const med = () => page.evaluate(() => { const w = window as W, G = w.__rua2.G2(), n2 = w.s.news2 || [], cr = G.cronica || [];
    const um = cr.filter((c: W) => c.tipo === 'marco' && ['primeiro_emprego', 'primeiro_relacionamento', 'casa_propria', 'primeiro_veiculo', 'primeiro_salario'].includes(c.k));
    return { kb: (localStorage.getItem(w.KEY) || '').length / 1024, ger: G.ger, dupN: n2.length - new Set(n2.map((x: W) => `${x.m}|${x.n}|${x.t}`)).size, quais: n2.filter((x: W, i: number) => n2.findIndex((y: W) => y.m === x.m && y.n === x.n && y.t === x.t) !== i).map((x: W) => `${x.m} ${x.n}: ${x.t}`), marcos: um.map((c: W) => `${c.ger}|${c.k}|${c.m}|${c.d}`), dupM: um.length - new Set(um.map((c: W) => `${c.ger}|${c.k}`)).size, posts: (w.s.social?.posts || []).length, mv: w.s.casa05 ? w.s.casa05.mv.length : 0, cron: cr.length }; });
  for (let y = 1; y <= 16; y++) {
    await page.evaluate(() => { const w = window as W; try { if (!w.s.prison) { w.foneApp = 'rede'; w.postarCel('rotina', 0); w.closeSheet(); } } catch (e) { } w.__rua2.passYear(); }); await limpa(page);
    if (y === 8) { await page.evaluate(() => { const w = window as W, s = w.s; if (!s.kids.some((k: W) => !k.dead)) s.kids.push({ n: 'Lia', g: 'f', age: 20, bm: s.month - 240, mae: 'Bruna', face: s.face }); w.__rua2.syncGente(); w.__rua2.die('saude'); });
      await page.locator('button:has-text("Continuar com")').first().click(); await limpa(page); }
  }
  const fim = await med();
  expect(fim.ger).toBe(2); expect(fim.dupN, fim.quais.join(' | ')).toBe(0); expect(fim.dupM, fim.marcos.join(' | ')).toBe(0);
  expect(fim.kb).toBeLessThan(600); expect(fim.posts).toBeLessThanOrEqual(30); expect(fim.mv).toBeLessThanOrEqual(14); expect(fim.cron).toBeLessThanOrEqual(600);
  await page.reload(); await limpa(page);
  const r = await med(); expect(r.ger).toBe(2); expect(r.cron).toBe(fim.cron);
  expect(errors).toEqual([]);
});
