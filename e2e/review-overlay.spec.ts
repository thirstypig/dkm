import type { Page, Route } from '@playwright/test';
import { test, expect, WORKER } from './fixtures';

const KEY = 'test-passphrase';
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'Content-Type, Authorization',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

/** A stand-in for the dkm-review Worker: same auth rule, comments in memory. */
/** Opens the feedback panel whether it is open, opening, or collapsed to its tab. */
async function openPanel(page: Page) {
  const panel = page.locator('[data-review-panel]');
  const tab = page.locator('[data-review-tab]');
  await expect(panel.or(tab).filter({ visible: true })).toHaveCount(1);
  if (!(await panel.isVisible())) await tab.click();
  await expect(panel).toBeVisible();
}

async function mockWorker(page: Page) {
  const threads: Record<string, unknown[]> = {};
  const posts: Array<Record<string, unknown>> = [];
  await page.route(`${WORKER}/**`, async (route: Route) => {
    const req = route.request();
    const json = (status: number, body: unknown) => route.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (req.headers()['authorization'] !== `Bearer ${KEY}`) return json(401, { error: 'Wrong passphrase' });
    if (req.method() === 'GET') {
      const thread = new URL(req.url()).searchParams.get('thread')!;
      return json(200, { comments: [...(threads[thread] ?? [])].reverse() });
    }
    const body = req.postDataJSON();
    posts.push(body);
    const comment = { ...body, id: String(posts.length), createdAt: new Date().toISOString() };
    (threads[body.thread] ??= []).push(comment);
    return json(201, { comment });
  });
  return posts;
}

test('public visitors get no overlay and never download it', async ({ page }) => {
  const chunks: string[] = [];
  page.on('request', (r) => { if (/\/_astro\/overlay\./.test(r.url())) chunks.push(r.url()); });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#dkm-review')).toHaveCount(0);
  expect(chunks).toEqual([]);
});

test('a reviewer unlocks, comments, pins on a link without leaving, and turns it off', async ({ page }) => {
  const posts = await mockWorker(page);
  await page.goto('/about/?review');
  await expect(page).toHaveURL(/\/about\/$/); // ?review is stripped

  await page.locator('#dkm-review-pass').fill('wrong');
  await page.locator('[data-review-key] button[type="submit"]').click();
  await expect(page.locator('[data-review-error]')).toContainText(/didn.t work/);

  await page.locator('#dkm-review-pass').fill(KEY);
  await page.locator('[data-review-key] button[type="submit"]').click();
  await openPanel(page);

  await page.locator('#dkm-review-name').fill('Tester');
  await page.locator('#dkm-review-text').fill('Tighten this intro.');
  await page.locator('[data-review-add]').click();
  await expect(page.locator('[data-review-list] li')).toHaveCount(1);
  expect(posts[0]).toMatchObject({ thread: 'about', text: 'Tighten this intro.', name: 'Tester' });

  // Pin on a real link: the click must place the pin, not navigate.
  await page.locator('[data-review-pin]').click();
  const link = page.locator('main a[href="/contact/"], main a[href^="/contact/?"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/about\/$/);
  await page.locator('#dkm-review-pin-text').fill('Button label?');
  await page.locator('[data-review-pin-save]').click();
  await expect.poll(() => posts.length).toBe(2);
  expect(posts[1]).toMatchObject({ thread: 'about', text: 'Button label?' });
  expect(posts[1].band).toMatch(/^(phone|tablet|desktop)$/);
  await expect(page.locator('.rv-pin')).toHaveCount(1);

  await openPanel(page);
  await page.locator('[data-review-off]').click();
  await expect(page.locator('#dkm-review')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#dkm-review')).toHaveCount(0);
});
