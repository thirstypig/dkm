import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { laDate, isLive, isFirstTuesday } from '../src/data/schedule';
import { allPosts, publishedPosts } from '../src/data/blog';
import { duePosts } from '../scripts/due-posts';

const SUFFIX = ' · DKM';
const CORE = ['/services/', '/approach/', '/about/', '/contact/', '/faq/'];
const body = (slug: string) =>
  readFileSync(`src/content/blog/${slug}.md`, 'utf8').replace(/^---[\s\S]*?\n---\n/, '');

describe('publishing rules', () => {
  it('a draft never goes live, even after its date', () => {
    expect(isLive({ draft: true, date: '2027-01-05' }, '2030-01-01')).toBe(false);
  });

  it('an approved post waits for its date', () => {
    expect(isLive({ draft: false, date: '2027-01-05' }, '2027-01-04')).toBe(false);
    expect(isLive({ draft: false, date: '2027-01-05' }, '2027-01-05')).toBe(true);
    expect(isLive({ draft: false, date: '2027-01-05' }, '2027-02-01')).toBe(true);
  });

  it('the day turns over at midnight in Los Angeles, not UTC', () => {
    expect(laDate(new Date('2027-01-05T07:59:00Z'))).toBe('2027-01-04');
    expect(laDate(new Date('2027-01-05T08:01:00Z'))).toBe('2027-01-05');
  });

  it('the site publishes exactly the approved posts whose date has come', () => {
    expect(publishedPosts.map((p) => p.slug)).toEqual(
      allPosts.filter((p) => isLive(p.frontmatter)).map((p) => p.slug),
    );
  });
});

describe('monthly publishing job', () => {
  const files = [
    { slug: 'draft', draft: true, date: '2027-01-05' },
    { slug: 'done', draft: false, date: '2027-01-05' },
    { slug: 'due', draft: false, date: '2027-02-02' },
    { slug: 'future', draft: false, date: '2027-03-02' },
  ];
  it('picks approved posts that are due and not yet logged', () => {
    expect(duePosts(files, '- 2027-01-05 done\n', '2027-02-02')).toEqual(['due']);
  });

  it('runs on a schedule, apart from the deploy workflow', () => {
    expect(readFileSync('.github/workflows/publish-posts.yml', 'utf8')).toMatch(/schedule:\s+- cron:/);
    // GitHub pauses scheduled workflows on quiet repos; a pause must not touch push deploys.
    expect(readFileSync('.github/workflows/deploy.yml', 'utf8')).not.toContain('schedule:');
  });
});

describe('editorial calendar', () => {
  const dates = allPosts.map((p) => p.frontmatter.date).sort();

  it('has a launch post, then one on each first Tuesday from February 2027 to December 2028', () => {
    expect(allPosts).toHaveLength(24);
    const [launch, ...monthly] = dates;
    expect(launch).toBe('2026-12-13');
    for (const d of monthly) expect(isFirstTuesday(d), d).toBe(true);
    const months = Array.from({ length: 23 }, (_, i) => `${2027 + Math.floor((i + 1) / 12)}-${String(((i + 1) % 12) + 1).padStart(2, '0')}`);
    expect(monthly.map((d) => d.slice(0, 7))).toEqual(months);
  });

  it('only the launch post is public so far; the rest wait for approval', () => {
    expect(allPosts.filter((p) => !p.frontmatter.draft).map((p) => p.slug)).toEqual(['why-bookings-fail']);
  });
});

describe('post SEO', () => {
  it('every post targets its own search phrase, in the title, description and text', () => {
    const phrases = allPosts.map((p) => p.frontmatter.keyword.toLowerCase());
    expect(new Set(phrases).size).toBe(allPosts.length);
    for (const p of allPosts) {
      const f = p.frontmatter;
      const k = f.keyword.toLowerCase();
      expect((f.seoTitle ?? f.title).toLowerCase(), p.slug).toContain(k);
      expect(f.description.toLowerCase(), p.slug).toContain(k);
      expect(body(p.slug).toLowerCase(), p.slug).toContain(k);
    }
  });

  it('search titles fit Google results; titles and descriptions are unique', () => {
    const titles = allPosts.map((p) => (p.frontmatter.seoTitle ?? p.frontmatter.title) + SUFFIX);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(62);
    expect(new Set(titles).size).toBe(allPosts.length);
    expect(new Set(allPosts.map((p) => p.frontmatter.description)).size).toBe(allPosts.length);
  });

  it('every post has real length, subheadings and a link to a core page', () => {
    for (const p of allPosts) {
      const text = body(p.slug);
      expect(text.split(/\s+/).length, p.slug).toBeGreaterThanOrEqual(330);
      expect((text.match(/^## /gm) ?? []).length, p.slug).toBeGreaterThanOrEqual(3);
      expect(text, p.slug).not.toMatch(/^# /m);
      const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
      expect(links.length, p.slug).toBeGreaterThanOrEqual(1);
      // Core pages only: another post may not be live yet.
      for (const l of links) expect(CORE, `${p.slug} → ${l}`).toContain(l);
    }
  });

  it('list posts deliver the number in the title, counted in order', () => {
    const lists = allPosts.filter((p) => /^\d+ /.test(p.frontmatter.title));
    expect(lists.length).toBeGreaterThanOrEqual(5);
    for (const p of lists) {
      const n = Number(p.frontmatter.title.match(/^\d+/)![0]);
      const items = [...body(p.slug).matchAll(/^#{2,3} (\d+)\. /gm)].map((m) => Number(m[1]));
      expect(items, p.slug).toEqual(Array.from({ length: n }, (_, i) => i + 1));
      expect(p.frontmatter.seoTitle ?? p.frontmatter.title, p.slug).toMatch(new RegExp(`^${n} `));
    }
  });

  it('follows the site rules: no pricing, no "former"', () => {
    for (const p of allPosts) {
      expect(body(p.slug), p.slug).not.toMatch(/\$\s?\d|per week|installment|34,000|2,000|\bformer\b|NOT HR/i);
    }
  });
});
