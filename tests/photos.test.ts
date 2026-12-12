import { describe, it, expect, beforeAll } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Home from '../src/pages/index.astro';
import Services from '../src/pages/services.astro';
import Approach from '../src/pages/approach.astro';
import About from '../src/pages/about.astro';
import Contact from '../src/pages/contact.astro';

// 2026-12-12 (James's call): no photo, and no outfit, appears twice on the site.
// Photos from the same event share a look. Add every new photo here.
const LOOKS: Record<string, string> = {
  '01-ebony-power100': 'ebony',
  '02-bookshelf-portrait': 'bookshelf',
  '03-floral-blazer-portrait': 'floral blazer',
  '04-selfie-striped-scarf': 'striped scarf',
  '05-selfie-rainbow-scarf': 'rainbow scarf',
  '06-ebony-curtain': 'ebony',
  '07-ebony-step-and-repeat': 'ebony',
};

const html: Record<string, string> = {};
beforeAll(async () => {
  const c = await AstroContainer.create();
  for (const [k, page] of Object.entries({ Home, Services, Approach, About, Contact })) {
    html[k] = await c.renderToString(page);
  }
});

// Employer logos in the Home strip are not photos (tests/pages.test.ts covers them).
const imgs = (h: string) => h.replace(/<ul class="strip"[\s\S]*?<\/ul>/, '').match(/<img[^>]*>/g) ?? [];

describe('photos', () => {
  it('every photo file has a look', () => {
    const files = readdirSync('src/assets/photos').filter((f) => f.endsWith('.jpg')).map((f) => f.replace('.jpg', ''));
    expect(files.sort()).toEqual(Object.keys(LOOKS).sort());
  });

  it('no look is used twice anywhere in src', () => {
    const used = (readdirSync('src', { recursive: true }) as string[])
      .filter((f) => /\.(astro|ts|md)$/.test(f))
      .flatMap((f) => [...readFileSync(join('src', f), 'utf8').matchAll(/assets\/photos\/([\w-]+)\.jpg/g)].map((m) => LOOKS[m[1]]));
    expect(used.length).toBeGreaterThan(0);
    expect([...used].sort()).toEqual([...new Set(used)].sort());
  });

  it.each([
    ['Home', '01-ebony-power100'],
    ['Services', '05-selfie-rainbow-scarf'],
    ['Approach', '03-floral-blazer-portrait'],
    ['About', '02-bookshelf-portrait'],
    ['Contact', '04-selfie-striped-scarf'],
  ])('%s shows one photo: %s', (page, file) => {
    const found = imgs(html[page]);
    expect(found).toHaveLength(1);
    expect(found[0]).toContain(file);
  });

  it('page-opening photos are described for screen readers', () => {
    for (const page of ['Home', 'Services', 'Approach', 'About']) {
      expect(imgs(html[page])[0], page).toMatch(/alt="Donyell Kennedy-McCullough[^"]+"/);
    }
  });
});
