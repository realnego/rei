// Playwright: Rua 2.0 — o mundo das facções e da cidade anda sozinho por décadas sem erro e sem crescer
// sem fim; parceiro preso aparece na cadeia sem duplicar; quem sai descobre o que mudou; o jogador
// patrão é o chefe no mundo e, se larga, abre crise; save antigo ganha o mundo; promoção precisa de vaga.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = pathToFileURL(resolve('dist-single/index.html')).href;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type W = any;

async function limpa(page: Page) {
  for (let i = 0; i < 14 && await page.locator('#ov.on').count(); i++) {
    if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as W).cAct('auto')); continue; }
    const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click();
  }
}
async function comecar(page: Page, errors: string[]) {
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByText('Começar a vida').click(); await page.getByText('Bora').click(); await limpa(page);
  await page.evaluate(() => { const w = window as W; w.s.rep = 30; w.__rua2.joinGang('CM'); w.s.cash = 50000; });
}

test('20 anos de mundo: facções nascem e morrem, chefes mudam, nada cresce sem fim', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = []; await comecar(page, errors);
  for (let y = 0; y < 20; y++) {
    await page.evaluate(() => { const s = (window as W).s; s.health = Math.max(s.health, 70); s.happy = Math.max(s.happy, 50); });
    await page.evaluate(() => (window as W).__rua2.passYear()); await limpa(page);
  }
  const r = await page.evaluate(() => { const w = window as W, R = w.__rua2.R2(), F = Object.values(R.mundo.faccoes) as W[];
    return { vivas: F.filter(f => f.viva).length, chefesNovos: F.filter(f => f.ex.length).length, moradores: Object.keys(R.cidade.moradores).length, hist: R.hist.length, bytes: JSON.stringify(w.s).length, vivo: w.s.alive,
      vulgos: F.filter(f => f.viva).map(f => f.lider.vulgo), gangsOk: F.every(f => w.__rua2.GANGS[f.id]), mortasForaDoMapa: F.filter(f => !f.viva).every(f => !w.s.terr.includes(f.id)) }; });
  expect(errors).toEqual([]);
  expect(r.vivas).toBeGreaterThanOrEqual(4); expect(r.vivas).toBeLessThanOrEqual(9);
  expect(r.chefesNovos).toBeGreaterThan(0);
  expect(new Set(r.vulgos).size).toBe(r.vulgos.length);
  expect(r.gangsOk).toBe(true); expect(r.mortasForaDoMapa).toBe(true);
  expect(r.moradores).toBeLessThanOrEqual(320); expect(r.hist).toBeLessThanOrEqual(40); expect(r.bytes).toBeLessThan(1_500_000);
});

test('parceiro preso aparece na cadeia sem duplicar e quem sai descobre o que mudou', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = []; await comecar(page, errors);
  await page.evaluate(() => (window as W).__rua2.passYear()); await limpa(page);
  const nome = await page.evaluate(() => { const s = (window as W).s; const n = s.fnpc[0]; n.status = 'preso'; n.presoAte = s.month + 60; s.fnpcPresos = [n]; s.fnpc = s.fnpc.filter((x: W) => x !== n);
    s.prison = { left: 14, total: 14, place: 'Presídio do Mangue', pav: 'Pavilhão A', num: '1234', work: 0, study: 0, prep: 10, side: null, m: 0, why: 'teste', ficha: [], mods: [] }; (window as W).go('corre'); return n.n; });
  await limpa(page);
  for (let m = 0; m < 2; m++) { await page.evaluate(() => (window as W).prisonAct('passar')); await limpa(page); }
  const naCadeia = await page.evaluate(() => (window as W).s.prison.conv.presos.filter((x: W) => x.fnId).map((x: W) => x.nome));
  expect(naCadeia).toEqual([nome]);
  await page.evaluate(() => { const R = (window as W).__rua2.R2(); R.mundo.faccoes.BDM.lider.saude = 1; R.mundo.faccoes.BDM.lider.idade = 95; });
  let viuRecap = false;
  for (let k = 0; k < 40 && !viuRecap; k++) {
    const preso = await page.evaluate(() => !!(window as W).s.prison);
    await page.evaluate(p => p ? (window as W).prisonAct('passar') : (window as W).__rua2.travel((window as W).s.place), preso);
    for (let i = 0; i < 14 && await page.locator('#ov.on').count(); i++) {
      if (/cidade que tu deixou/.test(await page.locator('#md h2').innerText().catch(() => ''))) { viuRecap = true; await expect(page.locator('#md')).toContainText('longe da rua'); }
      if (await page.locator('#md .cb-wrap').count()) { await page.evaluate(() => (window as W).cAct('auto')); continue; }
      const bt = page.locator('#md button:not([disabled])'); if (!(await bt.count())) break; await bt.first().click();
    }
  }
  expect(viuRecap).toBe(true);
  const ids = await page.evaluate(() => { const s = (window as W).s; return [...s.fnpc, ...(s.fnpcPresos || [])].map((n: W) => n.id); });
  expect(new Set(ids).size).toBe(ids.length);
  expect(errors).toEqual([]);
});

test('patrão é o chefe no mundo; largar o comando abre crise; save antigo ganha o mundo', async ({ page }) => {
  test.setTimeout(60_000); // passa 6 meses de jogo: ~25s sozinho, mais sob a suíte inteira
  const errors: string[] = []; await comecar(page, errors);
  await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page);
  await page.evaluate(() => { const w = window as W; w.s.rank = 6; w.__rua2.becomePatrao('CM'); });
  expect(await page.evaluate(() => { const w = window as W; return [w.__rua2.R2().mundo.faccoes.CM.lider.id, w.__rua2.GANGS.CM.boss]; })).toEqual(['EU', expect.stringContaining('(tu)')]);
  for (let k = 0; k < 4; k++) { await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page); }
  expect(await page.evaluate(() => (window as W).__rua2.R2().mundo.faccoes.CM.lider.id)).toBe('EU');
  await page.evaluate(() => { const s = (window as W).s; s.rank = 0; s.member = null; }); await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page);
  const cm = await page.evaluate(() => { const f = (window as W).__rua2.R2().mundo.faccoes.CM; return { id: f.lider.id, crise: !!f.crise, ex: f.ex[0].id }; });
  expect(cm.id).not.toBe('EU'); expect(cm.crise).toBe(true); expect(cm.ex).toBe('EU');
  // save de antes da Rua 2.0
  await page.evaluate(() => { const s = (window as W).s; delete s.rua2; delete s.desdeCargo; s.member = 'BDM'; s.rank = 3; (window as W).save(); });
  await page.reload(); await limpa(page);
  const old = await page.evaluate(() => { const w = window as W; const R = w.__rua2.R2(); return [Object.keys(R.mundo.faccoes).length, R.cidade.bairros.length, w.s.desdeCargo != null]; });
  expect(old).toEqual([6, 26, true]);
  await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page);
  expect(errors).toEqual([]);
});

test('promoção precisa de tempo e vaga: pedir subida cedo demais não sobe', async ({ page }) => {
  const errors: string[] = []; await comecar(page, errors);
  await page.evaluate(() => (window as W).__rua2.travel((window as W).s.place)); await limpa(page);
  await page.evaluate(() => { const s = (window as W).s; s.desdeCargo = s.month; s.fxp = 9999; s.gangRel.CM = 100; (window as W).gangAct('CM', 'rank'); });
  await limpa(page);
  expect(await page.evaluate(() => (window as W).s.rank)).toBe(0);
  expect(errors).toEqual([]);
});
