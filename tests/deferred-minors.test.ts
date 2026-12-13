import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Base from '../src/layouts/Base.astro';

const css = readFileSync('src/styles/global.css', 'utf8');
// The phone breakpoint block, from its @media line to the end of the file.
const mobile = css.slice(css.indexOf('@media (max-width: 820px)'));

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('mobile menu button', () => {
  it('has a tap target of at least 44px each way', () => {
    const rule = css.match(/^\.burger \{[^}]*\}/m)?.[0] ?? '';
    const px = (prop: string) => Number(rule.match(new RegExp(`${prop}:\\s*(\\d+)px`))?.[1] ?? 0);
    expect(px('min-height')).toBeGreaterThanOrEqual(44);
    expect(px('min-width')).toBeGreaterThanOrEqual(44);
  });
});

describe('mobile nav without JavaScript', () => {
  it('marks <html> with a js class from an inline script in <head>', async () => {
    const html = await container.renderToString(Base, { props: { title: 'T', description: 'D' } });
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain("document.documentElement.classList.add('js')");
  });

  it('only hides the nav and shows the button when JavaScript has run', () => {
    // A bare `.nav { ... display: none` or `.burger { display: block` in the
    // phone block would strand no-JS visitors with no way to reach other pages.
    expect(mobile).not.toMatch(/^\s*\.nav \{[^}]*display:\s*none/m);
    expect(mobile).not.toMatch(/^\s*\.burger \{[^}]*display:\s*block/m);
    expect(mobile).toMatch(/\.js \.nav \{[^}]*display:\s*none/);
    expect(mobile).toMatch(/\.js \.burger \{[^}]*display:\s*block/);
    expect(mobile).toMatch(/\.js \.nav\.nav--open \{[^}]*display:\s*flex/);
  });
});

describe('deploy workflow', () => {
  it('typechecks before it builds and deploys', () => {
    const yml = readFileSync('.github/workflows/deploy.yml', 'utf8');
    expect(yml).toContain('npm run typecheck');
    expect(yml.indexOf('npm run typecheck')).toBeLessThan(yml.indexOf('npm run build'));
  });
});

describe('phone layout', () => {
  it('no page sets grid columns inline, which would override the one-column phone layout', () => {
    // 2026-12-11: Contact, About and Approach stayed two columns at 390px this way.
    const dirs = ['src/pages', 'src/components', 'src/layouts'];
    const files = dirs.flatMap((d) => (readdirSync(d, { recursive: true }) as string[]).filter((f) => f.endsWith('.astro')).map((f) => `${d}/${f}`));
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toContain('grid-template-columns');
  });
});

describe('About portrait on phones', () => {
  it('is not pinned while scrolling, so it never covers the bio', () => {
    expect(mobile).toMatch(/\.split \.img--portrait \{[^}]*position:\s*relative/);
  });
});

describe('page headers', () => {
  it('keep the side padding of .wrap, so headings line up with the content below', () => {
    const rule = css.match(/^\.ph \{[^}]*\}/m)?.[0] ?? '';
    expect(rule).toMatch(/padding-top:.*padding-bottom:/);
    expect(rule).not.toMatch(/padding:/);
  });
});

describe('Home first screen on phones', () => {
  it('drops the second logo and shortens the photo, so the pitch and button come up', () => {
    expect(mobile).toMatch(/\.mega-logo \{[^}]*display:\s*none/);
    expect(Number(mobile.match(/\.split \.img \{[^}]*min-height:\s*(\d+)px/)?.[1])).toBeLessThanOrEqual(340);
  });
});

describe('consent banner', () => {
  it('has buttons at least 44px tall', () => {
    expect(Number(css.match(/\.consent \.btn \{[^}]*min-height:\s*(\d+)px/)?.[1])).toBeGreaterThanOrEqual(44);
  });
});
