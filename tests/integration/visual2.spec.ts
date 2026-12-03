// Playwright: Visual 2.0 — sem rolagem de lado em nenhuma largura, HUD compacto pequeno, navegação com 6 abas + ampulheta,
// cenário no Início, mapa vivo, menu e ajustes, e o save antigo continua abrindo. Guarda capturas em production/qa/evidence.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = any;
const EV = 'production/qa/evidence/';
async function limpa(page: Page) {
  for (let i = 0; i < 16 && await page.locator('#ov.on').count(); i++) {
    if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as W).cAct('auto')); continue; }
    const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click();
  }
}

for (const largura of [320, 360, 390, 430, 768, 1280]) {
  test(`largura ${largura}: nada vaza de lado e o HUD não come a tela`, async ({ page }) => {
    test.setTimeout(60_000);
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width: largura, height: largura >= 1024 ? 800 : 780 });
    await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
    await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
    for (const t of ['corre', 'mapa', 'vida', 'trampo', 'rua', 'grana']) {
      await page.evaluate(t => (window as W).go(t), t); await page.waitForTimeout(80);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sobra, `aba ${t} vaza ${sobra}px`).toBeLessThanOrEqual(0);
    }
    await page.evaluate(() => (window as W).go('corre')); await page.evaluate(() => scrollTo(0, 0));
    if (largura < 1024) {
      const h = await page.evaluate(() => document.querySelector('.top')!.getBoundingClientRect().height);
      expect(h / 780, `HUD ocupa ${Math.round(h)}px`).toBeLessThanOrEqual(0.18);
      await expect(page.locator('.nav button')).toHaveCount(7);
    }
    await expect(page.locator('.cena.palco')).toHaveCount(1);
    if ([320, 390, 1280].includes(largura)) await page.screenshot({ path: `${EV}visual2-inicio-${largura}.png` });
    expect(errors).toEqual([]);
  });
}

test('menu, ajustes, mapa vivo, conversa em cena e texto maior funcionam', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  await page.evaluate(() => (window as W).openSheet((window as W).maisSheet)); await expect(page.locator('#md .v3grid').first().locator('.v3tile')).toHaveCount(3); // o Menu; a segunda grade são os atalhos (lote 05)
  await page.evaluate(() => (window as W).ajuste('fz', 1.3)); expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fz').trim())).toBe('1.3');
  await page.evaluate(() => (window as W).ajuste('calmo', true)); expect(await page.evaluate(() => document.body.classList.contains('calmo'))).toBe(true);
  await page.evaluate(() => { (window as W).ajuste('fz', 1); (window as W).ajuste('calmo', false); (window as W).closeSheet(); });
  await page.evaluate(() => { const s = (window as W).s; s.ui.perM = s.month; s.ui.per = 'noite'; s.ui.clima = 'chuva'; (window as W).go('mapa'); });
  await expect(page.locator('#mapsvg g.vivo').first()).toBeAttached();
  await page.locator('#mapsvg').screenshot({ path: `${EV}visual2-mapa-noite-chuva.png` });
  await page.evaluate(() => { const s = (window as W).s, m = s.fam.find((f: W) => !f.dead); (window as W).cvx = { ref: 'f:' + m.id, pid: null, assunto: null, res: null }; (window as W).openSheet(() => (window as W).conversaG('f:' + m.id)); });
  await expect(page.locator('#md .cena-cvx .cena-p')).toHaveCount(2);
  await page.waitForTimeout(400); await page.screenshot({ path: `${EV}visual2-conversa.png` });
  await page.evaluate(() => (window as W).closeSheet());
  // o save salvo continua abrindo depois de recarregar
  await page.evaluate(() => (window as W).save()); await page.reload(); await limpa(page);
  await expect(page.locator('.hud3')).toHaveCount(1);
  expect(errors).toEqual([]);
});
