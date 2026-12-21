import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Checks the BUILT site. Skips when dist/ is absent (CI runs it again after
// `npm run build`).
const DIST = 'dist';
const PRICING = /\$\s?\d|per week|installment|34,000|2,000/i;

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

describe.skipIf(!existsSync(DIST))('built site', () => {
  const pages = existsSync(DIST) ? htmlFiles(DIST) : [];

  it('builds every core page', () => {
    // Blog posts, Credits and Press come and go with their publish flags
    // (tests/content.test.ts); the core pages must always be there.
    const built = pages.map((p) => p.slice(DIST.length + 1));
    for (const f of ['404.html', 'about/index.html', 'approach/index.html', 'contact/index.html',
      'faq/index.html', 'index.html', 'privacy/index.html', 'services/index.html',
      'services/talent-booking/index.html', 'services/talent-producing/index.html', 'who-she-works-with/index.html']) expect(built, f).toContain(f);
  });

  const ORIGIN = 'https://dkm.pasadenaworks.com';
  const live = pages.filter((p) => !p.endsWith('404.html'));
  const pathOf = (p: string) => '/' + p.slice(DIST.length + 1).replace(/index\.html$/, '');
  const meta = (html: string, attr: string, key: string) =>
    html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

  it('every page is priceless and free of "NOT HR"', () => {
    for (const p of pages) {
      const html = readFileSync(p, 'utf8');
      expect(html.replace(/<[^>]+>/g, ' '), p).not.toMatch(PRICING);
      expect(html, p).not.toContain('NOT HR');
      // Owner's call 2026-12-11: her title line never says "Former".
      expect(html.replace(/<[^>]+>/g, ' '), p).not.toMatch(/\bformer\b/i);
    }
  });

  it('is open to search engines: only the 404 is noindex', () => {
    for (const p of live) expect(readFileSync(p, 'utf8'), p).not.toContain('noindex');
    expect(readFileSync(join(DIST, '404.html'), 'utf8')).toContain('<meta name="robots" content="noindex">');
  });

  // Launch guard, reworked 2026-12-21 for Nodding (docs/decisions.md): public pages carry
  // only the tiny loader. Nodding's script is added at run time, in review mode only, so no
  // page links to it and nothing from the old overlay or its Worker ships.
  it('ships only the review loader: no Nodding tag in the pages, no old overlay', () => {
    const js = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.js'));
    const all = js.map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')).join('\n');
    for (const p of pages) {
      const html = readFileSync(p, 'utf8');
      // Astro inlines the small loader, so the address is in the page as text in its code;
      // what must never be there is a tag that loads Nodding for everyone.
      expect(html + all, p).toContain('nodding.pasadenaworks.com/v1/nodding.js');
      expect(html, p).not.toMatch(/<script[^>]+src=["']https:\/\/nodding\./);
      expect(html, p).not.toContain('data-review-panel');
      expect(html, p).not.toContain('/review/');
    }
    for (const old of ['data-review-panel', 'dkm-review.jimmyc316', 'REVIEW_KEY'])
      expect(all, old).not.toContain(old);
    expect(existsSync(join(DIST, 'review'))).toBe(false);
  });

  it('every live page has a canonical URL, social tags and structured data', () => {
    for (const p of live) {
      const html = readFileSync(p, 'utf8');
      const url = ORIGIN + pathOf(p);
      expect(html, p).toContain(`<link rel="canonical" href="${url}">`);
      expect(meta(html, 'property', 'og:url'), p).toBe(url);
      const isPost = /^\/blog\/[^/]+\/$/.test(pathOf(p));
      expect(meta(html, 'property', 'og:type'), p).toBe(isPost ? 'article' : 'website');
      expect(meta(html, 'property', 'og:title'), p).toBeTruthy();
      expect(meta(html, 'property', 'og:description'), p).toBeTruthy();
      expect(meta(html, 'property', 'og:image'), p).toBe(`${ORIGIN}/og.png`);
      expect(meta(html, 'name', 'twitter:card'), p).toBe('summary_large_image');
      const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
      const person = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
      expect(person.name, p).toBe('Donyell Kennedy-McCullough');
      expect(person.jobTitle, p).toBe('SVP, Artist & Talent Relations Strategy and Casting');
    }
  });

  it('titles and descriptions are unique, and descriptions fit search snippets', () => {
    const titles = live.map((p) => readFileSync(p, 'utf8').match(/<title>([^<]*)<\/title>/)![1]);
    const descs = live.map((p) => meta(readFileSync(p, 'utf8'), 'name', 'description')!);
    expect(new Set(titles).size).toBe(live.length);
    expect(new Set(descs).size).toBe(live.length);
    for (const d of descs) {
      expect(d.length, d).toBeGreaterThanOrEqual(70);
      expect(d.length, d).toBeLessThanOrEqual(160);
    }
  });

  it('titles carry her name or the services people search for', () => {
    const title = (f: string) => readFileSync(join(DIST, f), 'utf8').match(/<title>([^<]*)<\/title>/)![1];
    expect(title('index.html')).toMatch(/^Donyell Kennedy-McCullough .*Talent Produc/);
    expect(title('services/index.html')).toMatch(/Talent Producing/);
    expect(title('about/index.html')).toContain('Donyell Kennedy-McCullough');
    expect(title('contact/index.html')).toContain('Donyell Kennedy-McCullough');
  });

  it('each page declares itself: one H1, a typed WebPage node, breadcrumbs below home', () => {
    const types: Record<string, string> = { '/about/': 'AboutPage', '/contact/': 'ContactPage', '/faq/': 'FAQPage' };
    for (const p of live) {
      const html = readFileSync(p, 'utf8');
      const path = pathOf(p);
      expect((html.match(/<h1[\s>]/g) ?? []).length, p).toBe(1);
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1])['@graph'];
      const page = graph.find((n: { '@id'?: string }) => n['@id'] === `${ORIGIN}${path}#webpage`);
      expect(page, p).toBeTruthy();
      expect(page['@type'], p).toBe(types[path] ?? 'WebPage');
      expect(page.isPartOf?.['@id'], p).toBe(`${ORIGIN}/#website`);
      if (path === '/') continue;
      const items = page.breadcrumb.itemListElement;
      expect(items[0].item, p).toBe(`${ORIGIN}/`);
      expect(items.at(-1).item, p).toBe(`${ORIGIN}${path}`);
    }
  });

  it('every page asks about analytics, links the privacy page, and ships no Google tag in its HTML', () => {
    for (const p of pages) {
      const html = readFileSync(p, 'utf8');
      expect(html, p).toMatch(/<div[^>]*id="consent"[^>]*\bhidden\b/);
      expect(html, p).toContain('data-consent-reopen');
      expect(html, p).toContain('href="/privacy/"');
      expect(html, p).not.toMatch(/<script[^>]*googletagmanager/);
    }
  });

  it('the 404 has no canonical URL', () => {
    expect(readFileSync(join(DIST, '404.html'), 'utf8')).not.toContain('rel="canonical"');
  });

  it('robots.txt allows everything and points at the sitemap', () => {
    expect(readFileSync(join(DIST, 'robots.txt'), 'utf8')).toBe(
      `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`,
    );
  });

  it('sitemap lists every live page and not the 404', () => {
    const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(locs).toEqual(live.map((p) => ORIGIN + pathOf(p)).sort());
  });

  it('ships a 1200x630 PNG share image', () => {
    const png = readFileSync(join(DIST, 'og.png'));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it('CNAME names the subdomain', () => {
    expect(readFileSync(join(DIST, 'CNAME'), 'utf8').trim()).toBe('dkm.pasadenaworks.com');
  });

  it('never links YouTube', () => {
    // Removed 2026-12-11 (James): the channel's videos aren't relevant to the business.
    for (const p of pages) expect(readFileSync(p, 'utf8'), p).not.toMatch(/youtube\.com/i);
  });
});
