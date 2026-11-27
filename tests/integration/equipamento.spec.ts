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

test('a loja fica em Grana → Bens: comprar uma peça Ciclone paga, veste e sobe o óleo', async ({ page }) => {
  const errors = await comecar(page);
  const antes = await lerSave(page);
  await page.locator('.nav button', { hasText: 'Grana' }).click();
  await page.locator('.gseg button', { hasText: 'Bens' }).click();
  await expect(page.locator('.eqx-loja')).toBeVisible();
  await page.locator('.eqx-abas button', { hasText: 'Cabeça' }).click();
  await page.locator("button[onclick=\"comprarPeca('bone_ciclone')\"]").click();
  const depois = await lerSave(page);
  const bone = E.itens.find(i => i.id === 'bone_ciclone')!;
  expect(depois.roupa.veste.cabeca).toBe('bone_ciclone');
  expect(antes.cash - depois.cash).toBe(bone.preco);
  expect(depois.heat - antes.heat).toBe(E.marcas.ciclone.oleo);
  expect(depois.oleoRoupa).toBe(E.marcas.ciclone.oleo);
  expect(depois.face.roupa.chapeu).toEqual(bone.visual.chapeu);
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
  await page.locator('.nav button', { hasText: 'Grana' }).click();
  await page.locator('.gseg button', { hasText: 'Bens' }).click();
  const compra = async (aba: string, id: string) => {
    await page.locator('.eqx-abas button', { hasText: aba }).click();
    await page.locator(`button[onclick="comprarPeca('${id}')"]`).click();
  };
  await compra('Camisa', 'camiseta_ciclone_azul');
  await compra('Cabeça', 'bone_ciclone');
  await compra('Calça', 'calca_ciclone');
  expect((await lerSave(page)).naEscama).toBe(false);
  await compra('Tênis', 'runner_ciclone');
  expect((await lerSave(page)).naEscama).toBe(true);
  await expect(page.locator('#toast')).toContainText(/escama|excama/i);
  await page.locator('.pill', { hasText: '/' }).first().click();
  await expect(page.locator('.eqx-escama')).toBeVisible();
  expect(errors).toEqual([]);
});
