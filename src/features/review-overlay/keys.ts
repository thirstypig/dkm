/*
 * Pure helpers for the reviewer-only feedback overlay. Kept apart from the
 * overlay so the public loader can import them without pulling in the UI.
 */

/** Must match THREAD_RE in worker/src/lib.js (a test checks they are the same). */
export const THREAD_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){0,2}$/;

/** localStorage keys. FLAG: review mode on in this browser. TOKEN: the passphrase the Worker accepted. */
export const FLAG_KEY = 'dkm-review';
export const TOKEN_KEY = 'dkm-review-key';
export const NAME_KEY = 'dkm-review-name';
export const OPEN_KEY = 'dkm-review-open';

export type Band = 'phone' | 'tablet' | 'desktop';

/** "/" → "home", "/blog/why-bookings-fail/" → "blog/why-bookings-fail". One thread per page. */
export function threadFor(pathname: string): string {
  const parts = pathname.split('/').filter((p) => p && !/^index\.html?$/i.test(p));
  return parts.join('/').replace(/\.html?$/i, '').toLowerCase() || 'home';
}

/**
 * Pins are a percentage of the whole page, so they only line up on the same
 * layout. The bands follow the breakpoints in src/styles/global.css.
 */
export function bandFor(width: number): Band {
  if (width <= 480) return 'phone';
  if (width <= 820) return 'tablet';
  return 'desktop';
}

/** localStorage can throw (private mode, blocked storage): never let that break the page. */
export const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string): void { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del(k: string): void { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
