import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Footer from '../src/components/Footer.astro';
import { allPosts, publishedPosts } from '../src/data/blog';
import { faq } from '../src/data/faq';
import { credits } from '../src/data/credits';
import { press } from '../src/data/press';

const DIST = 'dist';
const ORIGIN = 'https://dkm.pasadenaworks.com';
const read = (f: string) => readFileSync(join(DIST, f), 'utf8');
const ldOf = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const findLd = (html: string, type: string) =>
  ldOf(html).flatMap((g) => g['@graph'] ?? [g]).find((n: { '@type': string }) => n['@type'] === type);

describe('blog posts (source)', () => {
  it('has the 2–3 drafts written for Donyell, all still drafts', () => {
    const drafts = allPosts.filter((p) => p.frontmatter.draft);
    expect(drafts.length).toBeGreaterThanOrEqual(2);
    expect(drafts.length).toBeLessThanOrEqual(3);
  });

  it('every post has a title, a snippet-length description, a real date and a draft flag', () => {
    for (const p of allPosts) {
      const f = p.frontmatter;
      expect(f.title, p.slug).toBeTruthy();
      expect(f.description.length, p.slug).toBeGreaterThanOrEqual(70);
      expect(f.description.length, p.slug).toBeLessThanOrEqual(160);
      expect(Number.isNaN(new Date(f.date).getTime()), p.slug).toBe(false);
      expect(typeof f.draft, p.slug).toBe('boolean');
    }
  });
});

describe('content data', () => {
  it('FAQ has real questions and answers', () => {
    expect(faq.length).toBeGreaterThanOrEqual(5);
    for (const q of faq) {
      expect(q.question.endsWith('?'), q.question).toBe(true);
      expect(q.answer.length, q.question).toBeGreaterThan(40);
    }
  });

  it('every credit and press item cites a source', () => {
    for (const c of credits.items) expect(c.source, c.title).toMatch(/^https:\/\//);
    for (const p of press.items) expect(p.source, p.title).toMatch(/^https:\/\//);
  });

  it('Credits and Press stay unpublished until Donyell confirms them', () => {
    expect(credits.published).toBe(false);
    expect(press.published).toBe(false);
  });
});

describe('footer', () => {
  it('links the FAQ, and the blog, Credits and Press only once they are public', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer, { props: {} });
    expect(html).toContain('href="/faq/"');
    expect(html.includes('href="/blog/"')).toBe(publishedPosts.length > 0);
    expect(html.includes('href="/credits/"')).toBe(credits.published);
    expect(html.includes('href="/press/"')).toBe(press.published);
  });
});

describe.skipIf(!existsSync(DIST))('built content', () => {
  it('builds a post only when it is not a draft', () => {
    for (const p of allPosts) {
      expect(existsSync(join(DIST, 'blog', p.slug, 'index.html')), p.slug).toBe(!p.frontmatter.draft);
    }
  });

  it('builds the blog index only once a post is published', () => {
    expect(existsSync(join(DIST, 'blog', 'index.html'))).toBe(publishedPosts.length > 0);
  });

  it('RSS lists exactly the published posts', () => {
    const xml = read('blog/rss.xml');
    expect(xml).toContain('<rss version="2.0"');
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]).sort();
    expect(links).toEqual(publishedPosts.map((p) => `${ORIGIN}/blog/${p.slug}/`).sort());
  });

  it('every published post is an article with BlogPosting data', () => {
    for (const p of publishedPosts) {
      const html = read(`blog/${p.slug}/index.html`);
      expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/blog/${p.slug}/">`);
      expect(html).toContain('<meta property="og:type" content="article">');
      const post = findLd(html, 'BlogPosting');
      expect(post.headline).toBe(p.frontmatter.title);
      expect(post.datePublished).toBe(new Date(p.frontmatter.date).toISOString().slice(0, 10));
      expect(post.author.name).toBe('Donyell Kennedy-McCullough');
    }
  });

  it('FAQ page carries FAQPage data for every question', () => {
    const html = read('faq/index.html');
    const page = findLd(html, 'FAQPage');
    expect(page.mainEntity.map((q: { name: string }) => q.name)).toEqual(faq.map((q) => q.question));
  });

  it('Credits and Press are not built at all while unpublished', () => {
    expect(existsSync(join(DIST, 'credits', 'index.html'))).toBe(credits.published);
    expect(existsSync(join(DIST, 'press', 'index.html'))).toBe(press.published);
  });
});
