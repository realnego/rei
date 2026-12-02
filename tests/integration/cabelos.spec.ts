// Playwright: barbearia e salão no motor novo (Grana → Bens): provador sem cobrar, pagar grava o estilo,
// genes não mudam, e o cabelo cresce com os meses. Build de arquivo único.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href + '?motor=novo';

test('salão: escolher no provador não cobra; pagar pinta, mantém os genes e cobra o preço do lugar', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click();
  const w = () => page.evaluate(() => { const s = (window as unknown as { s: { cash: number; face: { cg: unknown; cab: unknown } } }).s; return JSON.parse(JSON.stringify({ cash: s.cash, cg: s.face.cg, cab: s.face.cab })); });
  await page.evaluate(() => { const g = window as unknown as { s: { cash: number }; save: () => void; render: () => void; gsub: string; go: (t: string) => void }; g.s.cash = 50000; g.save(); g.gsub = 'bens'; g.go('grana'); });
  await expect(page.locator('.card', { hasText: 'CABELO' })).toBeVisible();
  await page.locator('button', { hasText: 'Barbearia e salão' }).click();
  await page.locator('#md button[onclick="salaoLugar(\'salao\')"]').click();
  await page.locator('#md button[onclick="salaoServ(\'pintar\')"]').click();
  await page.locator('#md button[onclick="salaoAlvo(\'azul\')"]').click();
  const antes = await w();
  await expect(page.locator('#md button.sal-cor.sel')).toBeVisible();
  expect((await w()).cab).toEqual(antes.cab);
  await page.locator('#md button', { hasText: 'Pagar' }).click();
  const depois = await w();
  expect(depois.cab.tinta).toBe('azul'); expect(depois.cg).toEqual(antes.cg); expect(depois.cash).toBeLessThan(antes.cash);
  const m0 = depois.cab.meses; await page.evaluate(() => (window as unknown as { __rua2: { passYear: () => void } }).__rua2.passYear());
  expect((await w()).cab.meses).toBe(m0 + 12);
  expect(errors).toEqual([]);
});
