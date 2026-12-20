import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { landingPages, linkParts, livePage } from '../src/data/landing';
import LandingBody from '../src/components/LandingBody.astro';
import { sitemapPaths } from '../src/pages/sitemap.xml';
import Services from '../src/pages/services.astro';
import Home from '../src/pages/index.astro';

const PRICING = /\$\s?\d|per week|installment|34,000|2,000|\bformer\b|NOT HR/i;
const html: Record<string, string> = {};
let services = '';
let home = '';
beforeAll(async () => {
  const c = await AstroContainer.create();
  for (const p of landingPages) html[p.path] = await c.renderToString(LandingBody, { props: { page: p } });
  services = await c.renderToString(Services);
  home = await c.renderToString(Home);
});
const text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('landing pages', () => {
  it('are the two service pages and who she works with', () => {
    expect(landingPages.map((p) => p.path)).toEqual([
      '/services/talent-producing/', '/services/talent-booking/', '/who-she-works-with/',
    ]);
  });

  it('are all public (James, 2026-12-12)', () => {
    expect(landingPages.every((p) => p.published)).toBe(true);
  });

  it('each targets its own phrase, with search-length title and description', () => {
    expect(new Set(landingPages.map((p) => p.keyword)).size).toBe(3);
    for (const p of landingPages) {
      const k = p.keyword.toLowerCase();
      expect(p.title.toLowerCase(), p.path).toContain(k);
      expect(p.description.toLowerCase(), p.path).toContain(k);
      expect(text(html[p.path]).toLowerCase(), p.path).toContain(k);
      expect(`${p.title} · DKM`.length, p.path).toBeLessThanOrEqual(62);
      expect(p.description.length, p.path).toBeGreaterThanOrEqual(70);
      expect(p.description.length, p.path).toBeLessThanOrEqual(160);
    }
  });

  it('each has one H1, real length and no pricing', () => {
    for (const p of landingPages) {
      const h = html[p.path];
      expect((h.match(/<h1[\s>]/g) ?? []).length, p.path).toBe(1);
      expect((h.match(/<h2[\s>]/g) ?? []).length, p.path).toBeGreaterThanOrEqual(4);
      expect(text(h).split(' ').length, p.path).toBeGreaterThanOrEqual(350);
      expect(text(h), p.path).not.toMatch(PRICING);
    }
  });

  it('are in the sitemap and linked only once published', () => {
    for (const p of landingPages) {
      expect(sitemapPaths().includes(p.path), p.path).toBe(p.published);
      expect((services + home).includes(`href="${p.path}"`), p.path).toBe(p.published);
      expect(livePage(p.path) !== undefined, p.path).toBe(p.published);
    }
  });
});

describe('landing page links', () => {
  const hrefs = (h: string) => [...h.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);

  it('offer an inquiry button right under the lede', () => {
    for (const p of landingPages) {
      const top = html[p.path].slice(0, html[p.path].indexOf('<h2'));
      expect(top, p.path).toMatch(/<a [^>]*class="btn btn-primary"[^>]*href="\/contact\/(\?service=(producing|booking))?"/);
    }
  });

  it('link each other, About and the parent page from the copy', () => {
    const [producing, booking, who] = landingPages.map((p) => hrefs(html[p.path]));
    expect(producing).toEqual(expect.arrayContaining(['/services/', '/services/talent-booking/', '/about/']));
    expect(booking).toEqual(expect.arrayContaining(['/services/', '/services/talent-producing/', '/about/']));
    expect(who).toEqual(expect.arrayContaining(['/services/talent-producing/', '/services/talent-booking/', '/about/']));
  });

  it('every linked phrase appears exactly once in its page, so an edit cannot drop a link silently', () => {
    for (const p of landingPages) {
      const copy = p.sections.flatMap((s) => [...(s.paragraphs ?? []), ...(s.after ? [s.after] : [])]).join('\n');
      for (const l of p.links) expect(copy.split(l.phrase).length - 1, `${p.path}: ${l.phrase}`).toBe(1);
    }
  });

  it('never links a hidden landing page', () => {
    const page = { ...landingPages[0], links: [{ phrase: 'booking', href: '/services/hidden/' }] };
    expect(linkParts('talent booking here', page.links)).toEqual(['talent booking here']);
  });
});

describe.skipIf(!existsSync('dist'))('built landing pages', () => {
  it('exist only once published, with Service data on the service pages', () => {
    for (const p of landingPages) {
      const file = `dist${p.path}index.html`;
      expect(existsSync(file), p.path).toBe(p.published);
      if (!p.published || !p.serviceType) continue;
      const graph = JSON.parse(readFileSync(file, 'utf8').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1])['@graph'];
      const s = graph.find((n: { '@type': string }) => n['@type'] === 'Service');
      expect(s.serviceType).toBe(p.serviceType);
      expect(s.provider['@id']).toBe('https://dkm.pasadenaworks.com/#business');
    }
  });
});
