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

// Regressão: a lista de quem quer entrar na equipe nascia vazia e nunca enchia (o refreshCands da
// fábrica tinha o mesmo nome do da equipe e ganhava). Antes da correção: "QUEREM ENTRAR · 0".
test('tem gente querendo entrar na equipe desde o começo, e rodar a quebrada troca a lista', async ({ page }) => {
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  for (let i = 0; i < 5 && await page.locator('#ov.on').count(); i++) await page.locator('#md button:not([disabled])').first().click();
  await page.locator('.nav button', { hasText: 'Rua' }).click();
  await page.locator('.rseg button', { hasText: 'Equipe' }).click();
  await expect(page.getByText(/QUEREM ENTRAR · [1-9]/)).toBeVisible();
  const antes = await page.evaluate(() => (window as unknown as { s: { cands: { n: string }[] } }).s.cands.map(c => c.n).join());
  await page.getByText(/Rodar a quebrada/).click();
  const depois = await page.evaluate(() => (window as unknown as { s: { cands: { n: string }[] } }).s.cands.map(c => c.n).join());
  expect(depois).not.toBe(antes);
});
