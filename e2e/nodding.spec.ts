import { test, expect } from './fixtures';

const NODDING = 'https://nodding.pasadenaworks.com/v1/nodding.js';
// Stands in for Nodding's script: adds its marker element (tests never reach the real Nodding).
const STUB = 'const d=document.createElement("div");d.setAttribute("data-nodding","");d.dataset.site=document.currentScript.dataset.site;document.body.append(d);';

test('public visitors never contact Nodding', async ({ page, errors }) => {
  const calls: string[] = [];
  page.on('request', (r) => { if (r.url().includes('nodding.pasadenaworks.com')) calls.push(r.url()); });
  for (const path of ['/', '/about/', '/services/', '/contact/']) {
    await page.goto(path);
    await expect(page.locator('main')).toBeVisible();
  }
  expect(calls).toEqual([]);
  await expect(page.locator('[data-nodding]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('?review loads Nodding for site "dkm" on every page until ?review=off', async ({ page, errors }) => {
  await page.route(NODDING, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: STUB }));
  await page.goto('/about/?review');
  await expect(page.locator('[data-nodding]')).toHaveAttribute('data-site', 'dkm');
  await expect(page).toHaveURL(/\/about\/$/);
  await page.goto('/services/');
  await expect(page.locator('[data-nodding]')).toHaveCount(1);
  await page.goto('/?review=off');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('[data-nodding]')).toHaveCount(0);
  await page.goto('/about/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('[data-nodding]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
