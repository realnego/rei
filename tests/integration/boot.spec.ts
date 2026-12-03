// Playwright: a build de arquivo único aberta do disco. O jogo é feito de menus em HTML, sem
// canvas e sem o gancho window.game, então o teste clica nos botões como o jogador.
// npm run smoke roda só o teste @boot.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;

/** Abre a build juntando todo erro de página e de console. */
async function open(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(build);
  return errors;
}

/** Fixa a sorte (Math.random) e o relógio (Date.now), para uma partida se repetir igual. */
async function pin(page: Page, seed: number): Promise<void> {
  await page.addInitScript(sd => {
    let a = sd >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let n = 1767225600000;
    Date.now = () => (n += 1000);
  }, seed);
}

test('abre na criação de personagem e começa a vida sem erros @boot', async ({ page }) => {
  const errors = await open(page);
  await expect(page.getByText('ESCOLHA SEU ROSTO')).toBeVisible();
  await page.getByText('Começar a vida').click();
  await expect(page.getByText('Bem-vindo ao Corre')).toBeVisible();
  await page.getByText('Bora').click();
  await expect(page.getByText('Saúde').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('passar o tempo avança o mês, e a mesma sorte repete a partida exatamente', async ({ page }) => {
  async function run(): Promise<{ month: number; save: string }> {
    await page.context().clearCookies();
    await pin(page, 7);
    const errors = await open(page);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByText('Começar a vida').click();
    await page.getByText('Bora').click();
    for (let m = 0; m < 3; m++) {
      await page.locator('[onclick="timeMenu()"]').first().click();
      // pendência importante em aberto (lote 05): o jogo pergunta antes; segue mesmo assim
      const aviso = page.locator('#md button', { hasText: 'mesmo assim' });
      if (await aviso.count()) await aviso.click();
      await page.getByText(/1 m[eê]s/).first().click();
      // o resumo da virada (lote 05) fecha com um toque, como o jogador faz
      if (await page.locator('.passagem').count()) await page.locator('.passagem').first().click().catch(() => {});
      // um evento do mês pode abrir um aviso; fecha escolhendo a primeira opção que dá pra escolher
      for (let i = 0; i < 5 && await page.locator('#ov.on').count(); i++) {
        await page.locator('#md button:not([disabled])').first().click();
      }
    }
    expect(errors).toEqual([]);
    const save = await page.evaluate(() => {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)!;
        if (k.startsWith('ocorre')) return localStorage.getItem(k)!;
      }
      return '';
    });
    return { month: JSON.parse(save).month as number, save };
  }
  const first = await run();
  expect(first.month).toBeGreaterThanOrEqual(1);
  expect(await run()).toEqual(first);
});
