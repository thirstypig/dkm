/*
 * Reviewer-only loader for Nodding (nodding.pasadenaworks.com), the shared review tool.
 * Loaded on every page from src/layouts/Base.astro. For a normal visitor it reads the URL and
 * two localStorage keys, then stops: public visitors never contact Nodding.
 *
 * It adds Nodding's script when this browser is in review mode (a page was opened with ?review;
 * ?review=off turns it off), when someone is already signed in to Nodding, or when the page was
 * opened from Nodding's sign-in email (#nodding-login=…). ?review=off also forgets this browser's
 * Nodding sign-in, so it turns review mode off for everyone.
 *
 * The two keys are Nodding's own, so Nodding agrees about review mode (the DKM site in Nodding
 * has "Reviewers only" on).
 */
export const NODDING_SRC = 'https://nodding.pasadenaworks.com/v1/nodding.js';
export const SITE_KEY = 'dkm';
export const REVIEW_KEY = `nodding:review:${SITE_KEY}`;
export const SESSION_KEY = `nodding:session:${SITE_KEY}`;

const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string): void { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del(k: string): void { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

export function initReview(): boolean {
  const url = new URL(location.href);
  const asked = url.searchParams.get('review');
  if (asked !== null) {
    if (asked === 'off') { store.del(REVIEW_KEY); store.del(SESSION_KEY); } else store.set(REVIEW_KEY, '1');
    url.searchParams.delete('review');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    if (asked === 'off') return false;
  }
  const on = store.get(REVIEW_KEY) === '1' || store.get(SESSION_KEY) !== null || /nodding-login=/.test(location.hash);
  if (!on) return false;
  if (!document.querySelector(`script[src="${NODDING_SRC}"]`)) {
    const s = document.createElement('script');
    s.src = NODDING_SRC;
    s.dataset.site = SITE_KEY;
    s.async = true;
    document.head.append(s);
  }
  return true;
}
