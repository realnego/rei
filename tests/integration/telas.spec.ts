// Playwright: a tela inicial é o jornal do mês e o tráfico (mercado, zap, estoque, bocas) fica na Rua.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;

test('a tela inicial mostra o jornal e não o mercado; o mercado fica na Rua → Tráfico', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  for (let i = 0; i < 5 && await page.locator('#ov.on').count(); i++) await page.locator('#md button:not([disabled])').first().click();
  await expect(page.locator('.jornal')).toBeVisible();
  await expect(page.getByText(/MERCADO ·/)).toHaveCount(0);
  await page.locator('.nav button', { hasText: 'Rua' }).click();
  await page.locator('.rseg button', { hasText: 'Tráfico' }).click();
  await expect(page.getByText(/MERCADO ·/)).toBeVisible();
  await expect(page.getByText(/MINHAS BOCAS/)).toBeVisible();
  await page.locator('.nav button', { hasText: 'Cidade' }).click();
  await expect(page.getByText('RANKING DAS FACÇÕES')).toHaveCount(0);
  expect(errors).toEqual([]);
});
