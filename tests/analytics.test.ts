// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CONSENT_KEY, initConsent, trackLead } from '../src/scripts/analytics';

const ID = 'G-TEST123';
const tags = () => document.querySelectorAll('script[src*="googletagmanager"]');
const el = (s: string) => document.querySelector<HTMLElement>(s)!;
const start = (host = 'dkm.pasadenaworks.com') => initConsent({ id: ID, liveHost: 'dkm.pasadenaworks.com', host });

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.head.innerHTML = '';
  document.body.innerHTML = `<div id="consent" hidden><button data-consent="decline">No thanks</button>
    <button data-consent="accept">Accept</button></div><button data-consent-reopen>Cookie settings</button>`;
  const w = window as unknown as Record<string, unknown>;
  delete w.gtag; delete w.dataLayer; delete w[`ga-disable-${ID}`];
});

describe('analytics consent', () => {
  it('asks first and loads nothing until accepted', () => {
    start();
    expect(el('#consent').hidden).toBe(false);
    expect(tags()).toHaveLength(0);
  });

  it('accept loads GA once, without ad features, and is remembered', () => {
    start();
    el('[data-consent="accept"]').click();
    expect(tags()).toHaveLength(1);
    expect(el('#consent').hidden).toBe(true);
    expect(localStorage.getItem(CONSENT_KEY)).toBe('accepted');
    // `set`, not `config` options: the live tag ignores these in `config` (checked 2026-12-12).
    const calls = window.dataLayer!.map((a) => Array.from(a as ArrayLike<unknown>));
    expect(calls[0]).toEqual(['set', {
      allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: 'dkm.pasadenaworks.com',
      page_location: location.origin + location.pathname + location.search,
    }]);
    expect(calls.at(-1)).toEqual(['config', ID]);
  });

  it('never sends the part after # (a Nodding sign-in token can be there)', () => {
    history.replaceState(null, '', '/about/?x=1#nodding-login=' + 'T'.repeat(43));
    start();
    el('[data-consent="accept"]').click();
    const calls = window.dataLayer!.map((a) => Array.from(a as ArrayLike<unknown>));
    expect(JSON.stringify(calls)).not.toContain('nodding-login');
    expect((calls[0][1] as { page_location: string }).page_location).toMatch(/\/about\/\?x=1$/);
    history.replaceState(null, '', '/');
  });

  it('decline loads nothing and does not ask again', () => {
    start();
    el('[data-consent="decline"]').click();
    expect(tags()).toHaveLength(0);
    el('#consent').hidden = true;
    start();
    expect(el('#consent').hidden).toBe(true);
    expect(tags()).toHaveLength(0);
  });

  it('a returning visitor who accepted is counted without being asked', () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    start();
    expect(el('#consent').hidden).toBe(true);
    expect(tags()).toHaveLength(1);
  });

  it('cookie settings withdraws consent at once and asks again', () => {
    start();
    el('[data-consent="accept"]').click();
    el('[data-consent-reopen]').click();
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(true);
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    expect(el('#consent').hidden).toBe(false);
    el('[data-consent="accept"]').click();
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(false);
    expect(tags()).toHaveLength(1);
  });

  it('never loads GA outside the live site', () => {
    start('localhost');
    el('[data-consent="accept"]').click();
    expect(tags()).toHaveLength(0);
  });

  it('reports a sent inquiry only when GA is running, with no personal data', () => {
    expect(() => trackLead()).not.toThrow();
    const gtag = vi.fn();
    window.gtag = gtag;
    trackLead();
    expect(gtag.mock.calls).toEqual([['event', 'generate_lead']]);
  });
});
