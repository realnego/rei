// Playwright: romance do casal — painel de atributos, interações de romance, "Clima a dois" só entre
// adultos, recusa respeitada e transição discreta no momento íntimo. Build de arquivo único.
// Lote 07: determinístico. Cada mundo começa com a sorte fixada por semente (várias sementes), e o sorteio do
// aceite é trocado por um valor fixo só na hora de testar: aceite e recusa viram testes separados. O jogo continua aleatório.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = any;
const SEMENTES = [3, 17, 91];
/** Fixa a sorte antes de o jogo carregar (o mundo, o personagem e os eventos iniciais saem sempre iguais). */
async function semente(page: Page, sd: number) {
  await page.addInitScript(x => { let a = x >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, sd);
}
/** Troca o sorteio por um valor fixo (0 = sempre topa, 0.999 = sempre recusa), sem mexer no resto do jogo. */
const dado = (page: Page, v: number) => page.evaluate(x => { (window as W).Math.random = () => x; }, v);
async function comecar(page: Page, idadeDela: number, sd = SEMENTES[0]) {
  await semente(page, sd);
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click();
  for (let i = 0; i < 14 && await page.locator('#ov.on').count(); i++) { const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click(); }
  await page.evaluate(a => { const w = window as W; w.s.age = Math.max(20, w.s.age); w.s.cash = 20000; const c = w.mkPerson ? w.mkPerson('no rolê') : null;
    w.s.partner = { ...(c || { n: 'Bia Lins', g: 'f', face: w.s.face }), n: 'Bia Lins', g: 'f', age: a, rel: 70, trust: 70, married: true, liveIn: true, m: 30, stage: 'casado' };
    w.save(); w.render(); w.openSheet(() => w.personSheet('par:')); }, idadeDela);
}

for (const sd of SEMENTES) {
  test(`casal adulto (semente ${sd}): painel de atributos e interação de romance`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await comecar(page, 26, sd);
    await expect(page.locator('#md .rom-at')).toBeVisible();
    await expect(page.locator('#md .rom-l')).toHaveCount(10);
    await expect(page.locator('#md h3', { hasText: 'ROMANCE' })).toBeVisible();
    await expect(page.locator('#md h3', { hasText: 'CLIMA A DOIS' })).toBeVisible();
    await expect(page.locator('#md button[onclick="romInter(\'renovar_votos\')"]')).toHaveCount(1);
    await page.locator('#md button[onclick="romInter(\'cafune\')"]').click();
    expect(await page.evaluate(() => (window as W).s.partner.rom.usos.cafune.length)).toBe(1);
    expect(errors).toEqual([]);
  });

  test(`clima a dois (semente ${sd}): recusa é respeitada e não abre a transição`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await comecar(page, 26, sd);
    await page.evaluate(() => { const r = (window as W).s.partner.rom; r.desejo = 0; r.quimica = 0; r.conf = 0; r.ress = 90; r.fase = 'crise'; (window as W).s.partner.mood = 0; });
    const conf0 = await page.evaluate(() => (window as W).s.partner.rom.conf);
    await dado(page, 0.999); await page.evaluate(() => (window as W).romInter('momento_intimo'));
    await expect(page.locator('#md', { hasText: 'não tá no clima' })).toBeVisible();
    await expect(page.locator('.rom-fade')).toHaveCount(0);
    await page.locator('#md button', { hasText: 'Tudo bem, respeitar' }).click();
    expect(await page.evaluate(() => (window as W).s.partner.rom.conf)).toBeGreaterThanOrEqual(conf0);
    expect(await page.evaluate(() => ((window as W).s.partner.rom.usos.momento_intimo || []).length)).toBe(0);
    expect(errors).toEqual([]);
  });

  test(`clima a dois (semente ${sd}): aceite abre transição discreta que o toque pula`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await comecar(page, 26, sd);
    await page.evaluate(() => { const w = window as W; const r = w.s.partner.rom; r.desejo = 100; r.quimica = 100; r.conf = 100; r.ress = 0; r.ofensas = []; r.fase = 'paixao'; w.s.partner.mood = 100; });
    await dado(page, 0); await page.evaluate(() => (window as W).romInter('momento_intimo'));
    // dá pra engravidar: o jogo pergunta da proteção antes (como no sistema antigo)
    const prot = page.locator('#md button', { hasText: 'Com camisinha' }); if (await prot.count()) await prot.click();
    const fade = page.locator('.rom-fade'); await expect(fade).toBeVisible();
    const txt = (await fade.innerText()).toLowerCase(); expect(txt).toMatch(/luz|porta|ventilador/);
    if (sd === SEMENTES[0]) await page.screenshot({ path: 'production/qa/evidence/romance-transicao.png' });
    await fade.click(); await expect(fade).toHaveCount(0);
    expect(await page.evaluate(() => (window as W).s.partner.rom.usos.momento_intimo.length)).toBe(1);
    expect(errors).toEqual([]);
  });
}

test('casal com menor de idade não vê o Clima a dois', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await comecar(page, 17);
  await expect(page.locator('#md h3', { hasText: 'ROMANCE' })).toBeVisible();
  await expect(page.locator('#md h3', { hasText: 'CLIMA A DOIS' })).toHaveCount(0);
  await page.evaluate(() => (window as W).romInter('momento_intimo'));
  await expect(page.locator('.rom-fade')).toHaveCount(0);
  expect(errors).toEqual([]);
});
