import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Approach from '../src/pages/approach.astro';
import Contact from '../src/pages/contact.astro';

// 2026-12-11: two Ebony Power 100 portraits from her LinkedIn, placed by James's call.
let approach = '';
let contact = '';
beforeAll(async () => {
  const c = await AstroContainer.create();
  approach = await c.renderToString(Approach);
  contact = await c.renderToString(Contact);
});

const imgs = (h: string) => h.match(/<img[^>]*>/g) ?? [];

describe('Ebony photos', () => {
  it('live in src/assets/photos/', () => {
    expect(existsSync('src/assets/photos/06-ebony-curtain.jpg')).toBe(true);
    expect(existsSync('src/assets/photos/07-ebony-step-and-repeat.jpg')).toBe(true);
  });

  it('Approach opens with the curtain portrait, described for screen readers', () => {
    const hero = approach.match(/<section class="split"[\s\S]*?<\/section>/)?.[0] ?? '';
    const img = imgs(hero).find((i) => i.includes('06-ebony-curtain'));
    expect(img).toBeDefined();
    expect(img).toMatch(/alt="Donyell Kennedy-McCullough[^"]+"/);
    expect(hero).toMatch(/<h1/);
  });

  it('Contact uses the step-and-repeat portrait instead of the selfie', () => {
    expect(imgs(contact).some((i) => i.includes('07-ebony-step-and-repeat'))).toBe(true);
    expect(contact).not.toContain('04-selfie-striped-scarf');
  });
});
