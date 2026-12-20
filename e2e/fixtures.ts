import { test as base, expect, type Page } from '@playwright/test';

export const WORKER = 'https://dkm-review.jimmyc316.workers.dev';

/** Every page: outside requests are blocked (Formspree and the Worker are
 *  routed per test, after this), analytics consent is "declined" so the
 *  banner stays out of the way, and console errors are collected. */
export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await use(errors);
  },
  page: async ({ page }, use) => {
    await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    await page.addInitScript(() => {
      try { if (!localStorage.getItem('dkm-analytics-consent')) localStorage.setItem('dkm-analytics-consent', 'declined'); } catch { /* ignore */ }
    });
    await use(page);
  },
});
export { expect };

/** Paths listed in the built sitemap, so new public pages are covered automatically. */
export async function sitemapPaths(page: Page): Promise<string[]> {
  const xml = await (await page.request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}
