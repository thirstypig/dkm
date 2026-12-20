import { describe, it, expect, beforeAll } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Base from '../src/layouts/Base.astro';
import Header from '../src/components/Header.astro';
import { site } from '../src/data/site';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('Base layout', () => {
  it('renders no review gate or overlay UI for the public', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    expect(html).not.toContain('/review/');
    expect(html).not.toContain('data-review-panel');
    expect(html).not.toContain('DKM_REVIEW');
  });

  it('is indexable by default and noindex only when asked', async () => {
    const open = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    expect(open).not.toContain('noindex');
    const hidden = await container.renderToString(Base, { props: { title: 'T', description: 'D', noindex: true } });
    expect(hidden).toContain('<meta name="robots" content="noindex">');
  });

  it('carries the Google Search Console verification tag', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    expect(html).toContain('<meta name="google-site-verification" content="j77mstcC3NIh46dZTfcz4A7SfrL5ZdGaoHeDMiFn_2U">');
  });

  it('renders the page description', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    expect(html).toContain('<meta name="description" content="D">');
  });

  it('header logo is the DKM monogram linking home', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    const header = html.match(/<header[\s\S]*?<\/header>/)![0];
    const link = header.match(/<a[^>]*href="\/"[^>]*>([\s\S]*?)<\/a>/)!;
    expect(link[1]).toMatch(/<svg[^>]*viewBox="0 0 356 140"/);
    expect(link[0]).toMatch(/aria-label="DKM — home"/);
  });

  it('uses the DKM avatar as favicon', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    expect(html).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
  });

  it('marks the current nav item', async () => {
    const html = await container.renderToString(Base, {
      props: { title: 'T', description: 'D', current: 'about' },
    });
    expect(html).toMatch(/<a[^>]*href="\/about\/"[^>]*aria-current="page"|<a[^>]*aria-current="page"[^>]*href="\/about\/"/);
    expect(html.match(/aria-current="page"/g)?.length).toBe(1);
  });

  it('footer links every social profile in a new tab', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    for (const s of site.socials) {
      const tag = html.match(new RegExp(`<a[^>]*href="${s.href.replace(/[.?/]/g, '\\$&')}"[^>]*>`, 'g'));
      expect(tag, s.label).not.toBeNull();
      expect(tag!.some((t) => t.includes('target="_blank"') && t.includes('rel="me noopener"')), s.label).toBe(true);
    }
  });
});

describe('Header', () => {
  it('links Instagram then LinkedIn as icons, top right', async () => {
    const html = await container.renderToString(Header, { props: {} });
    const ig = html.indexOf(`href="${site.socials.find((s) => s.label === 'Instagram')!.href}"`);
    const li = html.indexOf(`href="${site.socials.find((s) => s.label === 'LinkedIn')!.href}"`);
    expect(ig).toBeGreaterThan(-1);
    expect(li).toBeGreaterThan(ig);
    expect(html).toMatch(/<a[^>]*aria-label="LinkedIn"[^>]*>\s*<svg/);
  });

  it('mobile menu button toggles nav with aria-expanded', async () => {
    const html = await container.renderToString(Header, { props: {} });
    expect(html).toMatch(/<button[^>]*aria-controls="site-nav"/);
    expect(html).toMatch(/<button[^>]*aria-expanded="false"/);
    expect(html).toMatch(/<nav[^>]*id="site-nav"/);
  });
});
