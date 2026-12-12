import { describe, it, expect, beforeAll } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import About from '../src/pages/about.astro';
import Services from '../src/pages/services.astro';

let about = '';
let services = '';
beforeAll(async () => {
  const c = await AstroContainer.create();
  about = await c.renderToString(About);
  services = await c.renderToString(Services);
});

const hero = (h: string) => h.match(/<section class="split"[\s\S]*?<\/section>/)?.[0] ?? '';
const imgs = (h: string) => h.match(/<img[^>]*>/g) ?? [];

describe('About collage', () => {
  it('shows three photos, bookshelf portrait first', () => {
    const list = imgs(hero(about));
    expect(list).toHaveLength(3);
    expect(hero(about)).toMatch(/class="[^"]*\bcollage\b/);
    ['02-bookshelf-portrait', '03-floral-blazer-portrait', '04-selfie-striped-scarf'].forEach((n, i) =>
      expect(list[i]).toContain(n),
    );
  });

  it('describes each photo differently', () => {
    const alts = imgs(hero(about)).map((i) => i.match(/alt="([^"]+)"/)?.[1]);
    expect(alts.every(Boolean)).toBe(true);
    expect(new Set(alts).size).toBe(3);
  });
});

describe('Services photo', () => {
  it('uses the rainbow-scarf portrait, not the floral blazer', () => {
    const list = imgs(hero(services));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('05-selfie-rainbow-scarf');
    expect(list[0]).toMatch(/alt="Donyell Kennedy-McCullough[^"]+"/);
  });
});
