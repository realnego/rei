// Playwright: a tela de equipamento e mochila, e a loja de roupas, na build de arquivo único.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const E = JSON.parse(readFileSync('data/equipamentos.json', 'utf8')) as { inicial: string[]; marcas: Record<string, { oleo: number }>; itens: { id: string; preco: number; visual: { chapeu?: unknown } }[] };

const build = pathToFileURL(resolve('dist-single/index.html')).href;
const lerSave = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('ocorre_recife_v5')!));

async function comecar(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(build);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('Começar a vida').click();
  await page.getByText('Bora').click();
  return errors;
}

test('o chip da mochila abre o equipamento com a roupa inicial vestida', async ({ page }) => {
  const errors = await comecar(page);
  await page.locator('.pill', { hasText: '/' }).first().click();
  await expect(page.locator('.eqx-quadro')).toBeVisible();
  await expect(page.locator('.eqx-slot:not(.vazio)')).toHaveCount(E.inicial.length + 1); // + a mochila
  expect((await lerSave(page)).roupa.veste).toMatchObject({ camisa: 'camiseta_branca', calca: 'jeans_largo', tenis: 'chinelo' });
  expect(errors).toEqual([]);
});

const L = JSON.parse(readFileSync('data/lojas_roupa.json', 'utf8')) as { lojas: { id: string; mult: number }[] };
const C2 = JSON.parse(readFileSync('data/catalogo_v2.json', 'utf8')) as { itens: { id: string; preco: number; joia?: boolean; tintavel?: boolean }[]; paleta: string[] };
const precoDe = (id: string) => [...E.itens, ...C2.itens].find(i => i.id === id)!.preco;
async function irLojas(page: Page, loja: string) {
  await page.locator('.nav button', { hasText: 'Grana' }).click();
  await page.locator('.gseg button', { hasText: 'Bens' }).click();
  await expect(page.locator('.eqx-loja')).toBeVisible();
  await page.locator(`button[onclick="lojaEscolher('${loja}')"]`).click();
}

test('a loja fica em Grana → Bens: comprar Ciclone na loja de streetwear paga o preço da loja, veste e sobe o óleo', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { const w = window as unknown as { s: { cash: number }; save: () => void; render: () => void }; w.s.cash = 100000; w.save(); w.render(); });
  const antes = await lerSave(page);
  await irLojas(page, 'streetwear');
  const bt = page.locator('.eqx-prod', { has: page.locator('.eqx-m-ciclone') }).locator('button[onclick^="comprarPeca("]').first();
  const id = (await bt.getAttribute('onclick'))!.match(/comprarPeca\('([^']+)'/)![1];
  await bt.click();
  const depois = await lerSave(page), item = [...E.itens, ...C2.itens].find(i => i.id === id)! as { slot?: string };
  expect(Object.values(depois.roupa.veste)).toContain(id);
  expect(antes.cash - depois.cash).toBe(Math.round(precoDe(id) * L.lojas.find(l => l.id === 'streetwear')!.mult));
  expect(depois.oleoRoupa).toBeGreaterThanOrEqual(E.marcas.ciclone.oleo);
  expect(item).toBeTruthy();
  expect(errors).toEqual([]);
});

test('provador: provar e trocar a cor não cobra nada; comprar no provador grava a cor escolhida', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { const w = window as unknown as { s: { cash: number }; save: () => void; render: () => void }; w.s.cash = 100000; w.save(); w.render(); });
  await irLojas(page, 'popular');
  const prova = page.locator('.eqx-prod', { hasText: 'escolhe a cor' }).locator('button[onclick^="provarPeca("]').first();
  const id = (await prova.getAttribute('onclick'))!.match(/provarPeca\('([^']+)'/)![1];
  const antes = await lerSave(page);
  await prova.click();
  await expect(page.locator('#md .eqx-prov-corpo img')).toBeVisible();
  await page.locator(`#md button[onclick="provarCor('${id}','${C2.paleta[14]}')"]`).click();
  await expect(page.locator(`#md button.eqx-sw.sel[onclick="provarCor('${id}','${C2.paleta[14]}')"]`)).toBeVisible();
  expect((await lerSave(page)).cash).toBe(antes.cash);
  expect((await lerSave(page)).roupa.tem).not.toContain(id);
  await page.locator('#md button[onclick^="comprarPeca("]').first().click();
  const depois = await lerSave(page);
  expect(depois.roupa.tem).toContain(id);
  expect(depois.roupa.cores[id]).toBe(C2.paleta[14]);
  expect(depois.face.roupa['v2_' + Object.keys(depois.roupa.veste).find(k => depois.roupa.veste[k] === id)].cor).toBe(C2.paleta[14]);
  expect(errors).toEqual([]);
});

test('conjuntos: salvar, trocar e voltar não duplica nem cria peça', async ({ page }) => {
  const errors = await comecar(page);
  await page.locator('.pill', { hasText: '/' }).first().click();
  await page.locator('#md button[onclick="conjSalvar(\'Dia a dia\')"]').click();
  await page.evaluate(() => (window as unknown as { tirarPeca: (s: string) => void }).tirarPeca('camisa'));
  await page.locator('#md button[onclick="conjEscolher(\'Praia\')"]').click();
  await page.locator('#md button[onclick="conjSalvar(\'Praia\')"]').click();
  const meio = await lerSave(page);
  expect(meio.roupa.veste.camisa).toBeUndefined();
  await page.locator('#md button[onclick="conjEscolher(\'Dia a dia\')"]').click();
  await page.locator('#md button[onclick="conjVestir(\'Dia a dia\')"]').click();
  const fim = await lerSave(page);
  expect(fim.roupa.veste.camisa).toBe('camiseta_branca');
  expect(fim.roupa.tem).toEqual(meio.roupa.tem);
  expect(new Set(fim.roupa.tem).size).toBe(fim.roupa.tem.length);
  expect(errors).toEqual([]);
});

test('joia é patrimônio: comprar corrente de ouro na joalheria entra no patrimônio, brechó vende usada', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { const w = window as unknown as { s: { cash: number }; save: () => void; render: () => void }; w.s.cash = 100000; w.save(); w.render(); });
  const nw0 = await page.evaluate(() => (window as unknown as { netWorth: () => number }).netWorth());
  await irLojas(page, 'joalheria');
  const bt = page.locator('.eqx-prod', { hasText: 'Ouro' }).locator('button[onclick^="comprarPeca("]').first();
  const id = (await bt.getAttribute('onclick'))!.match(/comprarPeca\('([^']+)'/)![1];
  await bt.click();
  const nw1 = await page.evaluate(() => (window as unknown as { netWorth: () => number }).netWorth());
  const p = precoDe(id), mult = L.lojas.find(l => l.id === 'joalheria')!.mult;
  expect(nw1 - nw0).toBe(-Math.round(p * mult) + Math.round(p * 0.75)); // pagou o preço da loja; a joia vale a revenda do ouro
  await page.locator(`button[onclick="lojaEscolher('brecho')"]`).click();
  await expect(page.locator('.eqx-prod', { hasText: 'usada' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('a tela de equipamento só equipa: não tem loja dentro', async ({ page }) => {
  const errors = await comecar(page);
  await page.locator('.pill', { hasText: '/' }).first().click();
  await expect(page.locator('#md .eqx-quadro')).toBeVisible();
  await expect(page.locator('#md .eqx-vitrine')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('arsenal: quem tá começando não compra arma de fogo, mas compra arma branca; mochila não aparece na Rua', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { rsub = 'arsenal'; go('rua'); });
  await expect(page.getByText('Falta:').first()).toBeVisible();
  await expect(page.locator('.wcard button', { hasText: 'R$' })).toHaveCount(4); // só as 4 armas brancas
  await expect(page.getByText('MOCHILA')).toHaveCount(0);
  const antes = await lerSave(page);
  await page.locator('.wcard', { hasText: 'Faca' }).first().locator('button').click();
  const depois = await lerSave(page);
  expect(depois.weapon || depois.arsenal.length).toBeTruthy();
  expect(depois.heat).toBe(antes.heat); // arma branca não sobe óleo de mercado
  expect(errors).toEqual([]);
});

test('save antigo sem guarda-roupa ganha as peças iniciais', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('ocorre_recife_v5')!); delete s.roupa; delete s.face.roupa; localStorage.setItem('ocorre_recife_v5', JSON.stringify(s)); });
  await page.reload();
  await page.locator('.pill', { hasText: '/' }).first().click();
  await expect(page.locator('.eqx-quadro')).toBeVisible();
  expect((await lerSave(page)).roupa.tem).toEqual(E.inicial);
  expect(errors).toEqual([]);
});

test('vestir Ciclone da cabeça ao pé põe o jogador na escama, com aviso e selo no card', async ({ page }) => {
  const errors = await comecar(page);
  await page.evaluate(() => { const w = window as unknown as { s: { cash: number }; save: () => void; render: () => void }; w.s.cash = 100000; w.save(); w.render(); });
  const compra = (id: string) => page.evaluate(i => (window as unknown as { comprarPeca: (i: string) => void }).comprarPeca(i), id);
  await compra('camiseta_ciclone_azul');
  await compra('bone_ciclone');
  await compra('calca_ciclone');
  expect((await lerSave(page)).naEscama).toBe(false);
  await compra('runner_ciclone');
  expect((await lerSave(page)).naEscama).toBe(true);
  await expect(page.locator('#toast')).toContainText(/escama|excama/i);
  await page.locator('.pill', { hasText: '/' }).first().click();
  await expect(page.locator('.eqx-escama')).toBeVisible();
  expect(errors).toEqual([]);
});
