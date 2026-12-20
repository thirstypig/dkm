/* Design review items 4, 5, 7, 8, 9 (the ones that don't need Donyell):
   service preselect on Contact, 44px tap areas, Home cards to the service
   pages, Who She Works With in the footer, Read links and an inquiry band on
   the blog list. */
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { landingPages } from '../src/data/landing';
import ContactForm from '../src/components/ContactForm.astro';
import LandingBody from '../src/components/LandingBody.astro';
import Footer from '../src/components/Footer.astro';
import Home from '../src/pages/index.astro';
import BlogIndex from '../src/pages/blog/[...index].astro';

let c: AstroContainer;
beforeAll(async () => {
  c = await AstroContainer.create();
});

describe('service preselect on Contact', () => {
  it('the form marks each option with data-service and keeps its text', async () => {
    const html = await c.renderToString(ContactForm, { props: { formspreeId: 'x' } });
    expect(html).toMatch(/<option data-service="producing">Talent Producing \(ongoing series\)<\/option>/);
    expect(html).toMatch(/<option data-service="booking">Talent Booking \(single project\)<\/option>/);
    expect(html).toMatch(/<option data-service="unsure">Not sure yet<\/option>/);
  });
});

describe('inquiry buttons on the landing pages', () => {
  const button = async (path: string) => {
    const page = landingPages.find((p) => p.path === path)!;
    const html = await c.renderToString(LandingBody, { props: { page } });
    return html.match(/<a class="btn btn-primary" href="([^"]+)"/)?.[1];
  };
  it('carry the service on the two service pages', async () => {
    expect(await button('/services/talent-producing/')).toBe('/contact/?service=producing');
    expect(await button('/services/talent-booking/')).toBe('/contact/?service=booking');
  });
  it('stay plain on Who She Works With', async () => {
    expect(await button('/who-she-works-with/')).toBe('/contact/');
  });
});

describe('Home service cards', () => {
  it('link straight to the service pages', async () => {
    const html = await c.renderToString(Home);
    expect(html).toContain('href="/services/talent-producing/"');
    expect(html).toContain('href="/services/talent-booking/"');
    expect(html).not.toContain('href="/services/#producing"');
  });
});

describe('footer', () => {
  const who = landingPages.find((p) => p.path === '/who-she-works-with/')!;
  afterEach(() => { who.published = true; });

  it('lists Who She Works With while it is published', async () => {
    expect(await c.renderToString(Footer)).toContain('href="/who-she-works-with/"');
  });
  it('drops it when unpublished', async () => {
    who.published = false;
    expect(await c.renderToString(Footer)).not.toContain('/who-she-works-with/');
  });
});

describe('blog list', () => {
  it('has a Read link per post, each with its own name, and the inquiry band', async () => {
    // A getStaticPaths route types its props as never; it renders fine without any.
    const html = await c.renderToString(BlogIndex as unknown as Parameters<AstroContainer['renderToString']>[0]);
    // One h2 title link per post; nav and footer list items don't count.
    const posts = html.match(/<h2><a href="\/blog\//g)?.length ?? 0;
    const labels = [...html.matchAll(/<a class="link" href="\/blog\/[^"]+\/" aria-label="(Read: [^"]+)"/g)].map((m) => m[1]);
    expect(posts).toBeGreaterThan(0);
    expect(labels.length).toBe(posts);
    expect(new Set(labels).size).toBe(labels.length);
    expect(html).toContain('class="cta-band');
    expect(html).toContain('href="/contact/"');
  });
});

describe('tap areas', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');
  // Visual height of these links is ~16-20px; a ::before inset of at least
  // 12px above and below brings the target to 44px without moving anything.
  const insetOf = (selector: string) => {
    const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rule = css.match(new RegExp(`(?:^|[,\\s])${esc}[^{]*\\{([^}]*)\\}`, 'm'))?.[1] ?? '';
    return Number(rule.match(/inset:\s*-(\d+)px/)?.[1] ?? 0);
  };
  it('.link reaches at least 12px beyond its box vertically', () => {
    expect(insetOf('.link::before')).toBeGreaterThanOrEqual(12);
  });
  it('footer links and the cookie button do too', () => {
    expect(insetOf('.ftr a::before')).toBeGreaterThanOrEqual(12);
    expect(insetOf('.ftr-btn::before')).toBeGreaterThanOrEqual(12);
  });
});
