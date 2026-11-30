// Playwright: um save antigo com o jogador preso (formato de antes da Cadeia 2.0) abre na unidade nova,
// com as cinco abas, e passar meses roda a vida da cadeia sem erro.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
type W = { s: Record<string, any>; go: (t: string) => void; cadeiaSub: (k: string) => void; prisonAct: (a: string) => void };

test('save antigo preso migra pra Cadeia 2.0 e os meses passam com eventos, visitas e cabeça', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  for (let i = 0; i < 5 && await page.locator('#ov.on').count(); i++) await page.locator('#md button:not([disabled])').first().click();
  // prisão no formato antigo: nome de presídio velho, sem unidade, sem cabeça, sem pertences
  await page.evaluate(() => { const w = window as unknown as W; w.s.partner = { n: 'Bruna', rel: 9, face: w.s.fam[0].face, m: 0, g: 'f' }; w.s.prison = { left: 60, total: 60, place: 'Presídio do Mangue', pav: 'Pavilhão A', num: '1234', work: 0, study: 0, prep: 10, side: null, m: 0, why: 'teste', ficha: [], mods: [] }; w.go('corre'); });
  await expect(page.getByText('Presídio do Barro Alto').first()).toBeVisible();
  for (const [k, txt] of [['cela', /CELA \d+/], ['lafora', /QUEM PODE TE VISITAR/], ['agentes', /AGENTES DE PLANTÃO/], ['processo', /TUA PENA/], ['rotina', /ESSE MÊS/]] as const) {
    await page.evaluate(k => (window as unknown as W).cadeiaSub(k), k);
    await expect(page.getByText(txt).first()).toBeVisible();
  }
  for (let m = 0; m < 6; m++) {
    await page.evaluate(() => (window as unknown as W).prisonAct('passar'));
    for (let i = 0; i < 8 && await page.locator('#ov.on').count(); i++) {
      if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as unknown as { cAct: (a: string) => void }).cAct('auto')); continue; }
      await page.locator('#md button:not([disabled])').first().click();
    }
  }
  const p = await page.evaluate(() => { const x = (window as unknown as W).s.prison; return x && { uni: x.uni, psi: !!x.psi, m: x.m, fofoca: (x.fofoca || []).length, cd: Object.keys(x.evCd || {}).length + Object.keys(x.hist || {}).length }; });
  expect(p).toBeTruthy();
  expect(p!.uni).toBe('barro_alto');
  expect(p!.psi).toBe(true);
  expect(p!.m).toBeGreaterThanOrEqual(6);
  // o término com a Bruna aconteceu lá fora: não aparece direto no diário, só por quem trouxer a notícia
  const diario = await page.evaluate(() => (window as unknown as W).s.log.map((l: { t: string }) => l.t).join('\n'));
  expect(diario).not.toMatch(/Bruna e tu terminaram/);
  const sabe = await page.evaluate(() => { const x = (window as unknown as W).s.prison; return [...(x.rua || []), ...(x.ruaSabidas || [])].map((n: { t: string }) => n.t).join(' '); });
  expect(sabe).toMatch(/Bruna e tu terminaram/);
  expect(errors).toEqual([]);
});
