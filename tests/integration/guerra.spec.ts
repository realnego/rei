// Playwright: guerra por quarteirão na build de arquivo único — o bairro mostra os quarteirões,
// o plano mostra as abordagens, o bonde é escalado com arma e a ação vira um combate.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;

test('com bonde, ataca um quarteirão escalando o bonde e entra no combate sem erros', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  await page.evaluate(() => {
    const w = window as unknown as { s: Record<string, any>; openSheet: (f: () => string) => void; bairroSheet: (i: number) => string };
    const s = w.s; s.bonde = { n: 'Bonde do Teste' }; s.cash = 500000; s.rep = 60; s.arsenal = [5]; s.place = 16;
    for (let k = 0; k < 3; k++) s.crew.push({ id: 'g' + k, n: 'Soldado ' + k, face: s.face, role: 'soldado', loc: 'escolta', loy: 80, skill: 3, m: 1, w: 0, v: 0, kits: 0, hp: 100, kills: 0, fights: 0 });
    w.openSheet(() => w.bairroSheet(16));
  });
  await expect(page.locator('#md .qrow').first()).toBeVisible();
  await page.locator('#md button', { hasText: 'Atacar' }).first().click();
  await expect(page.locator('#md .plano')).toHaveCount(5);
  await page.locator('#md .plano', { hasText: 'Invasão de frente' }).locator('button').click();
  await expect(page.locator('#md .brow2')).toHaveCount(3);
  await page.locator('#md select').first().selectOption('5');
  expect(await page.evaluate(() => (window as unknown as { s: { crew: { w: number }[] } }).s.crew.at(-3)!.w)).toBe(5);
  await page.locator('#md button', { hasText: 'Partir pra ação' }).click();
  await expect(page.locator('#md .cb-wrap')).toBeVisible({ timeout: 4000 });
  expect(errors).toEqual([]);
});
