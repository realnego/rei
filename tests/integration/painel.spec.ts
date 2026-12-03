// Playwright: painel do jogador (lote 05, partes 3 e 4). A central junta as pendências por categoria e o "visto"
// esconde até o mês virar; o cabeçalho troca de modo pelos Ajustes; o jogo avisa pendência antes de passar o mês;
// a virada mostra o resumo; e os marcos aparecem em Minha História sem marco inventado em save que já tinha emprego.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = Record<string, any>;
test.use({ viewport: { width: 390, height: 844 } }); // no desktop o cabeçalho é sempre o completo

test('central, cabeçalho, aviso antes do mês, resumo e Minha História funcionam juntos', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  const limpa = async () => { for (let i = 0; i < 20 && await page.locator('#ov.on').count(); i++) { const b = page.locator('#md button:not([disabled])'); if (!(await b.count())) break; await b.last().click(); } };
  await limpa();
  // conta no vermelho = pendência de "Contas a vencer"
  await page.evaluate(() => { const w = window as unknown as W; w.s.bk.conta = -400; w.render(); w.openSheet(w.alertasSheet); });
  await expect(page.locator('#md .ce-cat', { hasText: 'Contas a vencer' })).toBeVisible();
  const antes = await page.locator('#md .ce-ok').count();
  await page.locator('#md .ce-ok').first().click();
  await expect(page.locator('#md .ce-ok')).toHaveCount(antes - 1);
  await expect(page.locator('#md .ce-vistos summary')).toContainText('Vistos esse mês (1)');
  await page.evaluate(() => (window as unknown as W).closeSheet());
  // cabeçalho minimalista esconde a faixa de contexto; completo mostra os medidores
  await page.evaluate(() => (window as unknown as W).painelHud('m'));
  await expect(page.locator('.top.hudM')).toHaveCount(1);
  await expect(page.locator('.top .h3ctx')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as W).painelHud('e'));
  await expect(page.locator('.hudE')).toHaveCount(1);
  await page.evaluate(() => (window as unknown as W).painelHud('c'));
  // aviso antes de virar o mês, depois o resumo
  await page.evaluate(() => (window as unknown as W).timeMenu());
  await expect(page.locator('#md')).toContainText('Antes de virar o mês');
  await page.locator('#md button', { hasText: 'mesmo assim' }).click();
  await page.locator('#md button', { hasText: 'Passar 1 mês' }).click();
  await expect(page.locator('.passagem.pt05')).toBeVisible();
  await expect(page.locator('.passagem.pt05')).toContainText('Custo de vida');
  await page.locator('.passagem.pt05').click();
  await limpa();
  // marco novo vai pra Minha História, com a pessoa junto
  await page.evaluate(() => { const w = window as unknown as W; w.s.partner = { n: 'Bruna', g: 'f', age: 24, rel: 70, face: w.s.fam[0].face, m: w.s.month }; w.render(); });
  await limpa();
  await page.evaluate(() => { const w = window as unknown as W; w.dsub = 'historia'; w.go('diario'); });
  await expect(page.locator('.hm-it', { hasText: 'Primeiro relacionamento' })).toBeVisible();
  const marcos = await page.evaluate(() => (window as unknown as W).s.gente.cronica.filter((c: W) => c.tipo === 'marco').map((c: W) => c.k));
  expect(marcos.filter((k: string) => k === 'primeiro_relacionamento')).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('save antigo com emprego e casa não ganha marco inventado ao abrir', async ({ page }) => {
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  // simula um save de antes do lote 05: sem a foto da história, já com emprego e casa própria
  const n = await page.evaluate(() => { const w = window as unknown as W; delete w.s.histFoto; w.s.gente.cronica = w.s.gente.cronica.filter((c: W) => c.tipo !== 'marco'); w.s.houseOwned = true; w.s.job = { k: 'caixa', lvl: 0, perf: 55, boss: 50, col: 50, m: 0, lastPromo: 0, bonus: 0, vac: -12, mates: [] }; w.render(); w.render(); return w.s.gente.cronica.filter((c: W) => c.tipo === 'marco').length; });
  expect(n).toBe(0);
});
