// Playwright: vida nos bairros, na build de arquivo único.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const D = JSON.parse(readFileSync('data/bairros_vida.json', 'utf8')) as { reputacao: { conversa_rep: number; ajuda_rep: number }; tipos: Record<string, { rep: number }> };
const build = pathToFileURL(resolve('dist-single/index.html')).href;
const PINA = 4;

async function comecarNoPina(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  for (let k = 0; k < 10 && await page.evaluate(() => document.querySelector('#ov')?.classList.contains('on')); k++)
    await page.locator('#md button:not([disabled])').first().click();
  await page.evaluate(i => { const w = window as unknown as { s: { place: number; cash: number }; save: () => void; render: () => void }; w.s.place = i; w.s.cash = 5000; w.save(); w.render(); }, PINA);
  return errors;
}
const lerBairros = (page: Page) => page.evaluate(() => (window as unknown as { s: { bairros: { rep: Record<string, number>; hist: Record<string, number> } } }).s.bairros);

test('no bairro onde tu tá dá pra pescar, conversar e ajudar, e a reputação sobe certinho', async ({ page }) => {
  const errors = await comecarNoPina(page);
  await page.locator('.nav button', { hasText: 'Cidade' }).click();
  await page.getByText('🏘️ Viver o bairro').click();
  await expect(page.locator('.bvd')).toContainText('Seu Amaro');
  await page.locator(`button[onclick="bairroAtiv('pina_pescar')"]`).click();
  await page.locator(`button[onclick="bairroFalar('amaro')"]`).click();
  await page.getByText('💬 Puxar conversa').click();
  await page.getByText('💬 Puxar conversa').click(); // a segunda conversa do mês não rende
  await page.getByText('📖 Perguntar da vida').click();
  await page.getByText('🪢 Ajudar a remendar a rede').click();
  const b = await lerBairros(page);
  expect(b.rep.Pina).toBe(D.tipos.pescar.rep + D.reputacao.conversa_rep + D.reputacao.ajuda_rep);
  expect(b.hist.amaro).toBe(1);
  await expect(page.locator('.bvd-resp')).toBeVisible();
  expect(errors).toEqual([]);
});

test('o botão de viver o bairro só aparece no bairro onde tu tá', async ({ page }) => {
  const errors = await comecarNoPina(page);
  await page.locator('.nav button', { hasText: 'Cidade' }).click();
  await expect(page.locator('#mpanel')).toContainText('Viver o bairro');
  await page.evaluate(() => (window as unknown as { openBairro: (i: number) => void }).openBairro(15));
  await expect(page.locator('#mpanel')).toContainText('Olinda');
  await expect(page.locator('#mpanel')).not.toContainText('Viver o bairro');
  expect(errors).toEqual([]);
});
