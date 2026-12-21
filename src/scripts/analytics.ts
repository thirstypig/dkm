/* Google Analytics, loaded only after the visitor accepts. Kept in a module so
   tests can run it. Nothing is requested from Google before that. */

export const CONSENT_KEY = 'dkm-analytics-consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface Options {
  id: string;
  /** GA runs only here, so previews never reach the reports. */
  liveHost: string;
  host?: string;
}

// localStorage throws in some private windows. The choice then lasts one page.
const store = {
  get: () => { try { return localStorage.getItem(CONSENT_KEY); } catch { return null; } },
  set: (v: string) => { try { localStorage.setItem(CONSENT_KEY, v); } catch { /* not remembered */ } },
  clear: () => { try { localStorage.removeItem(CONSENT_KEY); } catch { /* nothing stored */ } },
};

export function initConsent({ id, liveHost, host = location.hostname }: Options): void {
  const banner = document.getElementById('consent');
  if (!banner) return;
  const flags = window as unknown as Record<string, boolean>;
  const disableKey = `ga-disable-${id}`;

  const load = () => {
    flags[disableKey] = false;
    // Once per page: a second config would count the page view twice.
    if (host !== liveHost || document.querySelector('script[data-ga]')) return;
    window.dataLayer = window.dataLayer ?? [];
    // gtag.js reads the arguments object itself, not an array.
    window.gtag = function gtag() { window.dataLayer!.push(arguments); };
    // Must be `set`: the live tag ignored these as `config` options (2026-12-12),
    // which put cookies on the parent domain, out of reach of the delete below.
    window.gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: liveHost, // not the parent domain, which is another site
      // Never the part after #: Nodding's sign-in link carries a one-time token there.
      page_location: location.origin + location.pathname + location.search,
    });
    window.gtag('js', new Date());
    window.gtag('config', id);
    const tag = document.createElement('script');
    tag.async = true;
    tag.dataset.ga = '';
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(tag);
  };

  const saved = store.get();
  if (saved === 'accepted') load();
  else if (saved !== 'declined') banner.hidden = false;

  banner.querySelectorAll<HTMLElement>('[data-consent]').forEach((button) => {
    button.addEventListener('click', () => {
      const accepted = button.dataset.consent === 'accept';
      store.set(accepted ? 'accepted' : 'declined');
      banner.hidden = true;
      if (accepted) load();
    });
  });

  document.querySelectorAll('[data-consent-reopen]').forEach((button) => {
    button.addEventListener('click', () => {
      store.clear();
      flags[disableKey] = true; // stop now, not on the next page
      for (const c of document.cookie.split('; ')) {
        const name = c.split('=')[0];
        if (name.startsWith('_ga')) document.cookie = `${name}=; domain=${liveHost}; path=/; max-age=0`;
      }
      banner.hidden = false;
      banner.querySelector<HTMLElement>('[data-consent]')?.focus();
    });
  });
}

/** An inquiry was sent. Never pass what the visitor typed. */
export function trackLead(): void {
  window.gtag?.('event', 'generate_lead');
}
