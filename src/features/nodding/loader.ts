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
/** The version line in Nodding's panel. Raise the version when reviewers would notice a change.
 *  The build is GitHub's own count of deploys (astro.config.mjs); a build on a laptop has none. */
export const SITE_VERSION = '1.0';
const BUILD: string = typeof __BUILD_NUMBER__ === 'string' ? __BUILD_NUMBER__ : '';
const BUILT_AT: string = typeof __BUILT_AT__ === 'string' ? __BUILT_AT__ : '';
export const REVIEW_KEY = `nodding:review:${SITE_KEY}`;
export const SESSION_KEY = `nodding:session:${SITE_KEY}`;

function addMeta(name: string, content: string): void {
  if (!content || document.querySelector(`meta[name="${name}"]`)) return;
  const m = document.createElement('meta');
  m.name = name;
  m.content = content;
  document.head.append(m);
}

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
  addMeta('nodding-release', `Version ${SITE_VERSION}${BUILD ? ` · Build ${BUILD}` : ''}`);
  addMeta('nodding-updated', BUILT_AT);
  if (!document.querySelector(`script[src="${NODDING_SRC}"]`)) {
    const s = document.createElement('script');
    s.src = NODDING_SRC;
    s.dataset.site = SITE_KEY;
    s.async = true;
    document.head.append(s);
  }
  return true;
}
