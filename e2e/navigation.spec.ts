import { test, expect, sitemapPaths } from './fixtures';

test('every public page loads with one h1 and no console errors', async ({ page, errors }) => {
  const paths = await sitemapPaths(page);
  expect(paths.length).toBeGreaterThan(5);
  for (const path of paths) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator('h1'), path).toHaveCount(1);
  }
  // Blocked outside requests (fonts are local, so only analytics/embeds) log as
  // failed loads; anything else is a real error.
  expect(errors.filter((e) => !/Failed to load resource|ERR_FAILED|blocked/i.test(e))).toEqual([]);
});

test('the phone menu opens and leads to every nav page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu button shows only at phone width');
  await page.goto('/');
  // By class: its label changes to "Close" while the menu is open.
  const menu = page.locator('button.burger');
  // By id: role queries skip the closed (hidden) menu's links.
  const nav = page.locator('#site-nav');
  const hrefs = await nav.locator('a:not(.social)').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThan(3);
  for (const href of hrefs) {
    await page.goto('/');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await nav.locator(`a[href="${href}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${href.replace(/\//g, '\\/')}$`));
    await expect(page.locator('h1')).toHaveCount(1);
  }
});

test('footer links can be tapped above and below their text', async ({ page }) => {
  await page.goto('/');
  await page.locator('.ftr').scrollIntoViewIfNeeded();
  const misses = await page.locator('.ftr a, .ftr-btn').evaluateAll((els) => els.flatMap((el) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    return [-12, 0, 12].filter((dy) => { const n = document.elementFromPoint(x, y + dy); return !(n && (n === el || el.contains(n))); })
      .map((dy) => `${el.textContent?.trim() || 'logo'} @${dy}`);
  }));
  expect(misses).toEqual([]);
});

test('robots.txt allows all and names the sitemap; the 404 is noindex', async ({ page }) => {
  const robots = await (await page.request.get('/robots.txt')).text();
  expect(robots).toMatch(/Allow: \//);
  expect(robots).toContain('Sitemap: https://dkm.pasadenaworks.com/sitemap.xml');
  await page.goto('/no-such-page/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.goto('/');
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
});
