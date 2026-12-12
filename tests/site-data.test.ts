import { describe, it, expect } from 'vitest';
import { site } from '../src/data/site';

describe('site data', () => {
  it('title line is the approved LinkedIn-derived title', () => {
    expect(site.titleLine).toBe('SVP, Artist & Talent Relations Strategy and Casting');
    expect(site.titleLine).not.toContain('NOT HR');
  });

  it('social links are the four exact URLs, in order', () => {
    expect(site.socials.map((s) => s.label)).toEqual(['Instagram', 'Threads', 'LinkedIn', 'IMDb']);
    expect(site.socials.map((s) => s.href)).toEqual([
      'https://www.instagram.com/donyellkennedymccullough/',
      'https://www.threads.com/@donyellkennedymccullough',
      'https://www.linkedin.com/in/donyellkennedymccullough/',
      'https://www.imdb.com/name/nm0448002/',
    ]);
  });

  it('no social link carries an Instagram redirect or tracking param', () => {
    for (const s of site.socials) {
      expect(s.href).not.toMatch(/fbclid|l\.instagram\.com/);
    }
  });

  it('nav labels are in spec order', () => {
    expect(site.nav.map((n) => n.label)).toEqual(['Services', 'Approach', 'About', 'Contact']);
  });
});
