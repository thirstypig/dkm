// @vitest-environment happy-dom
// Reviewer-only feedback overlay. The Worker is always mocked: tests never hit it.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { threadFor, bandFor, THREAD_RE, FLAG_KEY, TOKEN_KEY, NAME_KEY } from '../src/features/review-overlay/keys';
import { initReview } from '../src/features/review-overlay/loader';
import { mountOverlay, type Mounted } from '../src/features/review-overlay/overlay';
import { THREAD_RE as WORKER_THREAD_RE } from '../worker/src/lib.js';

const API = 'https://dkm-review.test';
const flush = () => new Promise((r) => setTimeout(r, 0));
const q = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

type Call = { url: string; init?: RequestInit };
function mockFetch(comments: unknown[] = [], { status = 200 } = {}) {
  const calls: Call[] = [];
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (status !== 200) return json({ error: 'Unauthorized' }, status);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body));
      return json({ comment: { id: 'new', createdAt: '2026-12-19T12:00:00.000Z', ...body } }, 201);
    }
    return json({ comments });
  });
  return { fn: fn as unknown as typeof fetch, calls };
}

let mounted: Mounted | undefined;
beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<main><p>Hello</p><a id="link" href="/about/">About</a></main>';
  history.replaceState(null, '', '/about/');
  vi.restoreAllMocks();
});
afterEach(() => { mounted?.destroy(); mounted = undefined; vi.unstubAllGlobals(); });

describe('keys', () => {
  it('derives the thread from the path', () => {
    expect(threadFor('/')).toBe('home');
    expect(threadFor('/about/')).toBe('about');
    expect(threadFor('/blog/why-bookings-fail/')).toBe('blog/why-bookings-fail');
    expect(threadFor('/faq')).toBe('faq');
  });

  it('maps widths to the CSS breakpoints', () => {
    expect(bandFor(480)).toBe('phone');
    expect(bandFor(481)).toBe('tablet');
    expect(bandFor(820)).toBe('tablet');
    expect(bandFor(821)).toBe('desktop');
  });

  it('uses the same thread rule as the Worker', () => {
    expect(THREAD_RE.source).toBe(WORKER_THREAD_RE.source);
  });
});

describe('loader', () => {
  it('does nothing for a normal visitor', async () => {
    const load = vi.fn();
    expect(await initReview(load)).toBe(false);
    expect(load).not.toHaveBeenCalled();
    expect(localStorage.getItem(FLAG_KEY)).toBeNull();
    expect(document.querySelector('#dkm-review')).toBeNull();
  });

  it('?review turns review on, remembers it and tidies the URL', async () => {
    history.replaceState(null, '', '/about/?review&x=1#top');
    const load = vi.fn(async () => {});
    expect(await initReview(load)).toBe(true);
    expect(load).toHaveBeenCalledOnce();
    expect(localStorage.getItem(FLAG_KEY)).toBe('1');
    expect(location.search).toBe('?x=1');
    expect(location.hash).toBe('#top');
  });

  it('stays on later without the flag in the URL', async () => {
    localStorage.setItem(FLAG_KEY, '1');
    const load = vi.fn(async () => {});
    expect(await initReview(load)).toBe(true);
  });
});

describe('overlay', () => {
  it('asks for the passphrase and shows an inline error when it is wrong', async () => {
    // happy-dom has no native dialogs, so stub them to prove they're never used.
    const alert = vi.fn(); const prompt = vi.fn();
    vi.stubGlobal('alert', alert); vi.stubGlobal('prompt', prompt);
    const { fn } = mockFetch([], { status: 401 });
    mounted = await mountOverlay({ api: API, fetch: fn });
    q<HTMLInputElement>('#dkm-review-pass').value = 'nope';
    q<HTMLFormElement>('[data-review-key]').requestSubmit();
    await flush(); await flush();
    expect(q('[data-review-error]').textContent).toMatch(/passphrase/i);
    expect(q('[data-review-error]').hidden).toBe(false);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(alert).not.toHaveBeenCalled();
    expect(prompt).not.toHaveBeenCalled();
  });

  it('saves a passphrase the Worker accepts', async () => {
    const { fn, calls } = mockFetch();
    mounted = await mountOverlay({ api: API, fetch: fn });
    q<HTMLInputElement>('#dkm-review-pass').value = 'right';
    q<HTMLFormElement>('[data-review-key]').requestSubmit();
    await flush(); await flush();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('right');
    expect(new Headers(calls[0].init?.headers).get('Authorization')).toBe('Bearer right');
    expect(document.querySelector('[data-review-key]')).toBeNull();
    expect(q('[data-review-tab]')).toBeTruthy();
  });

  it('opens from the collapsed tab and posts to this page with the key', async () => {
    localStorage.setItem(TOKEN_KEY, 'k');
    const { fn, calls } = mockFetch();
    mounted = await mountOverlay({ api: API, fetch: fn });
    expect(q('[data-review-panel]').hidden).toBe(true);
    expect(q('[data-review-tab]').textContent).toContain('Feedback (0)');
    q('[data-review-tab]').click();
    expect(q('[data-review-panel]').hidden).toBe(false);
    expect(calls[0].url).toBe(`${API}/comments?thread=about`);

    q<HTMLInputElement>('#dkm-review-name').value = 'Donyell';
    q<HTMLTextAreaElement>('#dkm-review-text').value = 'Tighten this line';
    q('[data-review-add]').click();
    await flush(); await flush();
    const post = calls.find((c) => c.init?.method === 'POST')!;
    expect(post.url).toBe(`${API}/comments`);
    expect(new Headers(post.init?.headers).get('Authorization')).toBe('Bearer k');
    expect(JSON.parse(String(post.init?.body))).toEqual({ thread: 'about', text: 'Tighten this line', name: 'Donyell' });
    expect(q('[data-review-list]').textContent).toContain('Tighten this line');
    expect(q('[data-review-tab]').textContent).toContain('Feedback (1)');
  });

  it('draws pins only for the current screen size but lists every comment', async () => {
    localStorage.setItem(TOKEN_KEY, 'k');
    const width = vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1200);
    const { fn } = mockFetch([
      { id: 'a', text: 'desktop pin', createdAt: '2026-12-19T01:00:00.000Z', xPercent: 10, yPercent: 10, band: 'desktop' },
      { id: 'b', text: 'phone pin', createdAt: '2026-12-19T02:00:00.000Z', xPercent: 20, yPercent: 20, band: 'phone' },
      { id: 'c', text: 'plain note', createdAt: '2026-12-19T03:00:00.000Z' },
    ]);
    mounted = await mountOverlay({ api: API, fetch: fn });
    expect(document.querySelectorAll('.rv-pin')).toHaveLength(1);
    expect(q('[data-review-list]').querySelectorAll('li')).toHaveLength(3);
    expect(q('[data-review-list]').textContent).toMatch(/phone/i);
    width.mockReturnValue(400);
    window.dispatchEvent(new Event('resize'));
    expect(document.querySelectorAll('.rv-pin')).toHaveLength(1);
    expect(q('.rv-pin').getAttribute('aria-label')).toMatch(/phone pin/);
  });

  it('placing a pin on a link does not follow the link, and posts the band', async () => {
    localStorage.setItem(TOKEN_KEY, 'k');
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1200);
    const { fn, calls } = mockFetch();
    mounted = await mountOverlay({ api: API, fetch: fn });
    q('[data-review-tab]').click();
    q('[data-review-pin]').click();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 });
    q('#link').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(location.pathname).toBe('/about/');
    q<HTMLTextAreaElement>('#dkm-review-pin-text').value = 'Move this';
    q('[data-review-pin-save]').click();
    await flush(); await flush();
    const body = JSON.parse(String(calls.find((c) => c.init?.method === 'POST')!.init?.body));
    expect(body).toMatchObject({ thread: 'about', text: 'Move this', band: 'desktop' });
    expect(typeof body.xPercent).toBe('number');
    expect(typeof body.yPercent).toBe('number');
  });

  it('shows comment text as text, never as HTML', async () => {
    localStorage.setItem(TOKEN_KEY, 'k');
    const { fn } = mockFetch([{ id: 'x', text: '<img src=x onerror="window.__pwned=1">', createdAt: '2026-12-19T00:00:00.000Z' }]);
    mounted = await mountOverlay({ api: API, fetch: fn });
    expect(q('[data-review-list]').querySelector('img')).toBeNull();
    expect(q('[data-review-list]').textContent).toContain('<img src=x');
  });

  it('"Turn off review" forgets the flag and key and removes the overlay', async () => {
    localStorage.setItem(FLAG_KEY, '1');
    localStorage.setItem(TOKEN_KEY, 'k');
    localStorage.setItem(NAME_KEY, 'Donyell');
    const { fn } = mockFetch();
    mounted = await mountOverlay({ api: API, fetch: fn });
    q('[data-review-tab]').click();
    q('[data-review-off]').click();
    expect(localStorage.getItem(NAME_KEY)).toBeNull();
    expect(localStorage.getItem(FLAG_KEY)).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(document.querySelector('#dkm-review')).toBeNull();
  });

  it('a revoked key sends the reviewer back to the passphrase panel', async () => {
    localStorage.setItem(TOKEN_KEY, 'old');
    const { fn } = mockFetch([], { status: 401 });
    mounted = await mountOverlay({ api: API, fetch: fn });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(q('[data-review-key]')).toBeTruthy();
  });
});
