import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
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
