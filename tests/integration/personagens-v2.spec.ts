// Playwright: motor de personagens v2 — liga e desliga em Ajustes, desenha quem tem corpo no manifesto,
// deixa o motor antigo pra quem ainda não tem (criança), não muda o save e não quebra nada.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = any;
async function limpa(page: Page) {
  for (let i = 0; i < 16 && await page.locator('#ov.on').count(); i++) {
    if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as W).cAct('auto')); continue; }
    const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click();
  }
}

test('motor novo liga e desliga sem mexer no save, com o antigo de reserva', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  const srcPalco = () => page.evaluate(() => (document.querySelector('.cena.palco .cena-p img.pxi') as HTMLImageElement | null)?.src ?? '');
  const faceAntes = await page.evaluate(() => JSON.stringify((window as W).s.face));
  const antigo = await srcPalco();
  await page.evaluate(() => (window as W).ajuste('motor', 'novo')); await page.evaluate(() => (window as W).closeSheet());
  await expect.poll(srcPalco, { timeout: 10_000 }).not.toBe(antigo);
  const est = await page.evaluate(() => (window as W).__rua2.MOTOR2.estado());
  expect(est.erros).toEqual([]); expect(est.composicoes).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.body.classList.contains('motor2'))).toBe(true);
  // criança ainda não tem corpo novo: fica no motor antigo
  expect(await page.evaluate(() => (window as W).__rua2.visualV2({ g: 'm', sk: 2, kidA: 7 }))).toBeNull();
  // o save não ganha nada além da escolha do motor
  expect(await page.evaluate(() => JSON.stringify((window as W).s.face))).toBe(faceAntes);
  await page.evaluate(() => (window as W).ajuste('motor', 'antigo')); await page.evaluate(() => (window as W).closeSheet());
  await expect.poll(srcPalco).toBe(antigo);
  await page.screenshot({ path: 'production/qa/evidence/motor-v2-jogo.png' });
  expect(errors).toEqual([]);
});
