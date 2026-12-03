// Playwright: motor de personagens v2 — o único motor: desenha quem tem corpo no manifesto,
// deixa o desenho de reserva pra quem ainda não tem (criança), não muda o save e não quebra nada.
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

test('só o motor novo: desenha quem tem corpo, sem opção de voltar, sem mexer no save; bebê fica na reserva', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  const faceAntes = await page.evaluate(() => JSON.stringify((window as W).s.face));
  await expect.poll(() => page.evaluate(() => (window as W).__rua2.MOTOR2.estado().composicoes), { timeout: 10_000 }).toBeGreaterThan(0);
  const est = await page.evaluate(() => (window as W).__rua2.MOTOR2.estado());
  expect(est.erros).toEqual([]);
  expect(await page.evaluate(() => document.body.classList.contains('motor2'))).toBe(true);
  // Ajustes não tem mais a escolha do motor
  await page.evaluate(() => (window as W).openSheet((window as W).ajustesSheet));
  await expect(page.locator('#md', { hasText: 'Desenho atual' })).toHaveCount(0);
  await page.evaluate(() => (window as W).closeSheet());
  // bebê ainda não tem corpo novo: fica no desenho de reserva; criança e adolescente já têm
  expect(await page.evaluate(() => (window as W).__rua2.visualV2({ g: 'm', sk: 2, kidA: 1 }))).toBeNull();
  expect(await page.evaluate(() => (window as W).__rua2.visualV2({ g: 'f', sk: 2, kidA: 9 }).corpo)).toBe('crianca_f');
  expect(await page.evaluate(() => JSON.stringify((window as W).s.face))).toBe(faceAntes);
  await page.screenshot({ path: 'production/qa/evidence/motor-v2-jogo.png' });
  expect(errors).toEqual([]);
});
