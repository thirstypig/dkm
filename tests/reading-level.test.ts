import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { grade, prose } from './reading-level';
import { allPosts } from '../src/data/blog';
import { landingPages } from '../src/data/landing';
import { faq } from '../src/data/faq';

const expectGrade = (paragraphs: string[], name: string) => {
  const g = Math.round(grade(paragraphs) * 10) / 10;
  expect(g, `${name}: grade ${g}`).toBeGreaterThanOrEqual(9.5);
  expect(g, `${name}: grade ${g}`).toBeLessThan(12.5);
};

describe('copy reads at grade 10 to 12', () => {
  it('scores plain and formal English apart', () => {
    expect(grade(['The cat sat on the mat. It was a big cat.'])).toBeLessThan(3);
    expect(grade(['Institutional considerations necessitate comprehensive organizational accountability.'])).toBeGreaterThan(20);
  });

  it.each(allPosts.map((p) => p.slug))('post: %s', (slug) => {
    const body = readFileSync(`src/content/blog/${slug}.md`, 'utf8').replace(/^---[\s\S]*?\n---\n/, '');
    expectGrade(prose(body), slug);
  });

  it.each(landingPages.map((p) => [p.path, p] as const))('page: %s', (path, p) => {
    expectGrade([p.lede, ...p.sections.flatMap((s) => [...(s.paragraphs ?? []), ...(s.after ? [s.after] : [])])], path);
  });

  it('FAQ answers', () => {
    expectGrade(faq.map((f) => f.answer), 'faq');
  });

  it.each(['index', 'services', 'approach', 'about', 'privacy'])('page: %s', (name) => {
    const html = readFileSync(`src/pages/${name}.astro`, 'utf8').split('\n---\n')[1];
    const paragraphs = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.split(' ').length >= 8);
    expect(paragraphs.length).toBeGreaterThan(2);
    expectGrade(paragraphs, name);
  });
});
