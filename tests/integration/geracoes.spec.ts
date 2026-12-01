// Playwright: Gerações 2.0 — save antigo vira árvore, a vida dos outros anda sozinha, conversa offline
// funciona, o protagonista morre, um filho adulto assume no mesmo ano com o mundo intacto, e o jogo recarrega.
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

test('a família atravessa a morte do protagonista: herdeiro adulto assume no mesmo ano, mundo intacto', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  // parceira e dois filhos já adultos (save com história)
  await page.evaluate(() => { const s = (window as W).s; s.partner = { n: 'Bruna', g: 'f', age: 40, face: s.face, rel: 70, married: true, liveIn: true, m: 0, stage: 'casado' };
    for (const n of ['Lia', 'Davi']) s.kids.push({ n, g: n === 'Lia' ? 'f' : 'm', age: 22, bm: s.month - 22 * 12, mae: 'Bruna', face: s.face }); });
  for (let y = 0; y < 3; y++) { await page.evaluate(() => (window as W).__rua2.passYear()); await limpa(page); }
  const antes = await page.evaluate(() => { const w = window as W, G = w.__rua2.G2(); return { mes: w.s.month, eu: G.eu, nome: w.s.name, faccoes: Object.keys(w.s.rua2.mundo.faccoes).length, pessoas: Object.keys(G.p).length }; });
  expect(antes.pessoas).toBeGreaterThan(5);
  // conversa offline com um filho
  const fala = await page.evaluate(() => { const w = window as W; w.__rua2.syncGente(); const k = w.s.kids.find((x: W) => !x.dead); const ref = 'k:' + k.id; w.cvx = { ref, pid: k.pid, assunto: 'familia', res: null }; w.falarG(ref, 'carinho'); return w.cvx.res && w.cvx.res.fala; });
  expect(fala).toBeTruthy(); expect(fala).not.toMatch(/\{\w+\}/);
  await limpa(page);
  // aba Árvore abre e mostra a família
  await page.evaluate(() => { (window as W).vsub2 = 'arvore'; (window as W).go('vida'); });
  await expect(page.getByText(/FAMÍLIA .* GERAÇÃO/).first()).toBeVisible();
  await expect(page.getByText('CRÔNICA DA FAMÍLIA').first()).toBeVisible();
  // morre e um filho assume
  await page.evaluate(() => (window as W).__rua2.die('saude'));
  await expect(page.getByText('CONTINUAR A HISTÓRIA')).toBeVisible();
  await page.locator('button:has-text("Continuar com")').first().click(); await limpa(page);
  const depois = await page.evaluate(() => { const w = window as W, G = w.__rua2.G2(); return { mes: w.s.month, eu: G.eu, ger: G.ger, nome: w.s.name, idade: w.s.age, alive: w.s.alive, faccoes: Object.keys(w.s.rua2.mundo.faccoes).length, velho: G.p[(Object.values(G.p) as W[]).find(p => p.protag && p.protag.ger === 1).id].status, bio: !!G.bios[(Object.values(G.p) as W[]).find(p => p.protag && p.protag.ger === 1).id] }; });
  expect(depois.alive).toBe(true); expect(depois.mes).toBe(antes.mes); expect(depois.ger).toBe(2); expect(depois.eu).not.toBe(antes.eu);
  expect(['Lia', 'Davi']).toContain(depois.nome); expect(depois.idade).toBeGreaterThanOrEqual(24); expect(depois.faccoes).toBe(antes.faccoes);
  expect(depois.velho).toBe('morto'); expect(depois.bio).toBe(true);
  // o pai continua na árvore como falecido, e a vida segue
  for (let k = 0; k < 4; k++) { await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page); }
  await page.reload(); await limpa(page);
  expect(await page.evaluate(() => (window as W).__rua2.G2().ger)).toBe(2);
  expect(errors).toEqual([]);
});

test('save antigo (sem registro de pessoas) migra a família pra árvore sem duplicar ninguém', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  await page.evaluate(() => { const w = window as W; delete w.s.gente; w.s.fam.forEach((f: W) => delete f.pid); w.save(); });
  await page.reload(); await limpa(page);
  const r = await page.evaluate(() => { const w = window as W, G = w.__rua2.G2(); const pids = w.s.fam.map((f: W) => f.pid); return { semPid: pids.filter((x: W) => !x).length, unicos: new Set(pids).size === pids.length, rel: w.s.fam.map((f: W) => [f.role, (window as W).__rua2.G2() && G.p[f.pid] ? 1 : 0]) }; });
  expect(r.semPid).toBe(0); expect(r.unicos).toBe(true);
  expect(errors).toEqual([]);
});
