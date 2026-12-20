/*
 * Reviewer-only feedback overlay: a sidebar of comments for this page and
 * click-to-place pins, stored by the dkm-review Worker (worker/). Fetched only
 * by loader.ts, after a reviewer opened a page with ?review.
 *
 * The passphrase is never in this code: the reviewer types it, and the Worker
 * checks it against its REVIEW_KEY secret on every request.
 *
 * Rules (see the review-overlay skill): never alert/prompt/confirm (they freeze
 * browser automation); comment text is untrusted, so textContent only; place
 * pins in the capture phase so a click on a link does not navigate.
 */
import { site } from '../../data/site';
import { bandFor, threadFor, store, FLAG_KEY, TOKEN_KEY, NAME_KEY, OPEN_KEY, type Band } from './keys';

export type Comment = {
  id: string; text: string; createdAt: string; name?: string;
  xPercent?: number; yPercent?: number; band?: Band;
};
export type Mounted = { destroy(): void };
type Options = { api: string; fetch?: typeof fetch };

class HttpError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

const STYLES = `
#dkm-review{--rv-bg:#fff;--rv-ink:var(--ink,#111);--rv-muted:var(--muted,#6F6C65);--rv-line:var(--rule,#E4E0D6);
  --rv-brand:var(--accent,#7A2E22);--rv-on-brand:#fff;--rv-sunk:var(--stone,#F1EEE6);--rv-paper:var(--paper,#FAF8F3);
  font:14px/1.5 var(--font-ui,system-ui,sans-serif);color:var(--rv-ink)}
/* Sticky-note yellow: a color the site never uses, so the tab reads as a
   review tool, not part of her brand. Ink on it is ~13:1. */
#dkm-review .rv-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;writing-mode:vertical-rl;
  padding:16px 10px;border:1px solid #c9a400;border-right:0;border-radius:10px 0 0 10px;cursor:pointer;
  background:#ffd84d;color:#1d1600;font:700 15px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.02em;
  box-shadow:0 2px 4px rgba(0,0,0,.25),0 8px 20px rgba(0,0,0,.3)}
#dkm-review .rv-tab:hover{background:#ffe27a}
#dkm-review .rv-panel,#dkm-review .rv-key{position:fixed;right:0;z-index:2147483001;box-sizing:border-box;
  background:var(--rv-bg);border:1px solid var(--rv-line);box-shadow:0 8px 24px rgba(0,0,0,.15);display:flex;flex-direction:column;gap:10px;padding:14px}
#dkm-review .rv-panel{top:0;bottom:0;width:min(360px,100vw);overflow:auto;border-width:0 0 0 1px}
#dkm-review .rv-key{top:50%;transform:translateY(-50%);width:min(300px,calc(100vw - 16px));border-radius:10px 0 0 10px;border-right:0}
#dkm-review .rv-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
#dkm-review .rv-title{margin:0;font-weight:700;font-size:16px}
#dkm-review .rv-route{color:var(--rv-muted);font-weight:400}
#dkm-review .rv-note{margin:0;color:var(--rv-muted);font-size:13px}
#dkm-review label{font-weight:600}
#dkm-review textarea,#dkm-review input{font:inherit;width:100%;box-sizing:border-box;padding:8px 10px;
  border:1px solid var(--rv-line);border-radius:8px;background:var(--rv-paper);color:var(--rv-ink)}
#dkm-review textarea{min-height:84px;resize:vertical}
#dkm-review .rv-field{display:grid;gap:4px}
#dkm-review .rv-row{display:flex;gap:8px;flex-wrap:wrap}
#dkm-review .rv-btn{font:inherit;font-weight:600;padding:7px 12px;min-height:36px;border-radius:8px;cursor:pointer;
  border:1px solid var(--rv-line);background:var(--rv-sunk);color:var(--rv-ink)}
#dkm-review .rv-btn.rv-primary{background:var(--rv-brand);border-color:var(--rv-brand);color:var(--rv-on-brand)}
#dkm-review .rv-btn:focus-visible,#dkm-review .rv-tab:focus-visible,#dkm-review .rv-pin:focus-visible{outline:3px solid var(--rv-brand);outline-offset:2px}
#dkm-review .rv-status{margin:0;min-height:1.5em;color:var(--rv-muted);font-size:13px}
#dkm-review .rv-error{margin:0;color:#9b1c1c;font-size:13px}
#dkm-review .rv-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#dkm-review .rv-list li{padding:10px;border:1px solid var(--rv-line);border-radius:8px;background:var(--rv-paper)}
#dkm-review .rv-meta{display:block;color:var(--rv-muted);font-size:12px}
#dkm-review .rv-text{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
#dkm-review .rv-list .rv-btn{margin-top:6px;padding:3px 8px;min-height:0;font-size:12px}
#dkm-review .rv-empty{color:var(--rv-muted)}
#dkm-review .rv-off{margin-top:auto;align-self:flex-start}
#dkm-review .rv-pins{position:absolute;left:0;top:0;width:100%;z-index:2147482999;pointer-events:none}
#dkm-review .rv-pin{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;width:28px;height:28px;border-radius:50%;
  display:grid;place-items:center;padding:0;cursor:pointer;font:700 13px/1 var(--font-ui,system-ui,sans-serif);
  background:var(--rv-brand);color:var(--rv-on-brand);border:2px solid var(--rv-bg);box-shadow:0 0 0 1px var(--rv-brand),0 2px 6px rgba(0,0,0,.3)}
#dkm-review .rv-draft{opacity:.7}
#dkm-review .rv-pop{position:absolute;pointer-events:auto;width:min(280px,calc(100vw - 32px));box-sizing:border-box;display:grid;gap:8px;padding:12px;
  border-radius:10px;background:var(--rv-bg);border:1px solid var(--rv-line);box-shadow:0 8px 24px rgba(0,0,0,.2)}
#dkm-review .rv-hint{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483002;display:flex;align-items:center;gap:10px;
  max-width:calc(100vw - 32px);box-sizing:border-box;padding:8px 8px 8px 14px;border-radius:999px;
  background:var(--rv-ink);color:var(--rv-bg);box-shadow:0 4px 12px rgba(0,0,0,.25)}
#dkm-review .rv-hint .rv-btn{padding:4px 10px;min-height:0}
html.rv-placing,html.rv-placing *{cursor:crosshair!important}
html.rv-placing #dkm-review .rv-hint,html.rv-placing #dkm-review .rv-hint *{cursor:auto!important}
@media (max-width:640px){#dkm-review .rv-panel{width:100vw;border-left:0}}
#dkm-review [hidden]{display:none!important}`;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Partial<HTMLElementTagNameMap[K]> & Record<string, unknown> = {}, kids: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('data-') || k.startsWith('aria-') || k === 'role') n.setAttribute(k, String(v));
    else (n as unknown as Record<string, unknown>)[k] = v;
  }
  n.append(...kids);
  return n;
}
const fmt = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};
const isPin = (c: Comment) => typeof c.xPercent === 'number' && typeof c.yPercent === 'number';

/** Mounts the overlay. Resolves once the passphrase panel or the first load of comments is shown. */
export async function mountOverlay(opts: Options): Promise<Mounted> {
  const doFetch = opts.fetch ?? window.fetch.bind(window);
  const api = opts.api.replace(/\/$/, '');
  const thread = threadFor(location.pathname);
  const cleanups: (() => void)[] = [];
  const on = <T extends EventTarget>(t: T, type: string, fn: EventListener, capture = false) => {
    t.addEventListener(type, fn, capture);
    cleanups.push(() => t.removeEventListener(type, fn, capture));
  };

  const style = el('style', { textContent: STYLES });
  const root = el('div', { id: 'dkm-review' });
  document.head.append(style);
  document.body.append(root);

  let comments: Comment[] = [];
  let destroyed = false;
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    cleanups.forEach((f) => f());
    document.documentElement.classList.remove('rv-placing');
    root.remove();
    style.remove();
  };

  async function request(path: string, key: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${key}`);
    const res = await doFetch(api + path, { ...init, headers });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.info('[dkm-review] request failed', res.status, path);
      throw new HttpError(body.error || `Request failed (${res.status})`, res.status);
    }
    return body;
  }
  const fetchComments = async (key: string): Promise<Comment[]> => {
    const body = await request(`/comments?thread=${encodeURIComponent(thread)}`, key);
    return Array.isArray(body.comments) ? body.comments : [];
  };

  // ---------- passphrase panel ----------
  function showKeyPanel(message = ''): void {
    root.replaceChildren();
    const pass = el('input', { id: 'dkm-review-pass', type: 'password', autocomplete: 'current-password' });
    const error = el('p', { className: 'rv-error', 'data-review-error': '', hidden: !message, textContent: message, role: 'alert' });
    const unlock = el('button', { type: 'submit', className: 'rv-btn rv-primary', textContent: 'Start review' });
    const off = el('button', { type: 'button', className: 'rv-btn', textContent: 'Cancel' });
    const form = el('form', { className: 'rv-key', 'data-review-key': '', 'aria-label': 'Review passphrase' }, [
      el('p', { className: 'rv-title', textContent: 'Review mode' }),
      el('div', { className: 'rv-field' }, [el('label', { htmlFor: 'dkm-review-pass', textContent: 'Review passphrase' }), pass]),
      error,
      el('div', { className: 'rv-row' }, [unlock, off]),
    ]);
    off.addEventListener('click', turnOff);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const key = pass.value;
      if (!key) { error.textContent = 'Enter the review passphrase.'; error.hidden = false; return; }
      unlock.disabled = true;
      try {
        const list = await fetchComments(key);
        store.set(TOKEN_KEY, key);
        console.info('[dkm-review] passphrase accepted');
        showReview(key, list);
      } catch (err) {
        error.textContent = err instanceof HttpError && err.status === 401
          ? "That passphrase didn't work. Check it and try again."
          : `Couldn't reach the comments service: ${(err as Error).message}`;
        error.hidden = false;
        unlock.disabled = false;
      }
    });
    root.append(form);
    pass.focus();
  }

  function turnOff(): void {
    store.del(FLAG_KEY);
    store.del(TOKEN_KEY);
    store.del(OPEN_KEY);
    store.del(NAME_KEY); // shared computers: leave nothing behind
    console.info('[dkm-review] review mode off');
    destroy();
  }

  // ---------- review UI ----------
  function showReview(key: string, initial: Comment[]): void {
    root.replaceChildren();
    comments = initial;

    const tab = el('button', { type: 'button', className: 'rv-tab', 'data-review-tab': '', 'aria-controls': 'dkm-review-panel' });
    const close = el('button', { type: 'button', className: 'rv-btn', textContent: 'Close', 'data-review-close': '', 'aria-label': 'Close feedback' });
    const name = el('input', { id: 'dkm-review-name', type: 'text', maxLength: 40, autocomplete: 'name', value: store.get(NAME_KEY) ?? '' });
    const text = el('textarea', { id: 'dkm-review-text', maxLength: 2000 });
    const add = el('button', { type: 'button', className: 'rv-btn rv-primary', textContent: 'Add comment', 'data-review-add': '' });
    const pinBtn = el('button', { type: 'button', className: 'rv-btn', textContent: 'Pin on page', 'data-review-pin': '' });
    const status = el('p', { className: 'rv-status', role: 'status' });
    const list = el('ol', { className: 'rv-list', 'data-review-list': '', 'aria-label': 'Comments on this page, newest first' });
    const offBtn = el('button', { type: 'button', className: 'rv-btn rv-off', textContent: 'Turn off review', 'data-review-off': '' });
    const panel = el('aside', { id: 'dkm-review-panel', className: 'rv-panel', 'data-review-panel': '', hidden: true, 'aria-label': 'Review feedback' }, [
      el('div', { className: 'rv-head' }, [el('p', { className: 'rv-title' }, ['Feedback ', el('span', { className: 'rv-route', textContent: `· ${thread}` })]), close]),
      el('p', { className: 'rv-note', textContent: 'Only people with the review passphrase can see these comments. Pins show only at the screen size they were placed on.' }),
      el('div', { className: 'rv-field' }, [el('label', { htmlFor: 'dkm-review-name', textContent: 'Your name (optional)' }), name]),
      el('div', { className: 'rv-field' }, [el('label', { htmlFor: 'dkm-review-text', textContent: 'Comment on this page' }), text]),
      el('div', { className: 'rv-row' }, [add, pinBtn]),
      status, list, offBtn,
    ]);
    const layer = el('div', { className: 'rv-pins', 'data-review-pins': '' });
    const hintCancel = el('button', { type: 'button', className: 'rv-btn', textContent: 'Cancel' });
    const hint = el('div', { className: 'rv-hint', hidden: true, role: 'status' }, [
      el('span', { textContent: 'Click the page to place a pin. Esc cancels.' }), hintCancel,
    ]);
    root.append(layer, tab, panel, hint);

    let pop: HTMLElement | null = null;
    let placing = false;
    let reopenPanel = false;

    // Pins are % of the full document: size the layer to it on every redraw
    // (lazy images change the page height).
    const sizeLayer = () => {
      const de = document.documentElement;
      layer.style.height = '0px';
      layer.style.height = `${de.scrollHeight}px`;
      layer.style.width = `${de.scrollWidth}px`;
    };
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(sizeLayer);
      ro.observe(document.body);
      cleanups.push(() => ro.disconnect());
    }
    let lastBand = bandFor(window.innerWidth);
    on(window, 'resize', () => {
      const band = bandFor(window.innerWidth);
      if (band !== lastBand) { lastBand = band; closePop(); render(); } else sizeLayer();
    });

    const setOpen = (open: boolean, focus = true) => {
      panel.hidden = !open;
      tab.hidden = open;
      tab.setAttribute('aria-expanded', String(open));
      store.set(OPEN_KEY, open ? '1' : '0');
      if (focus) (open ? text : tab).focus();
    };
    tab.addEventListener('click', () => setOpen(true));
    close.addEventListener('click', () => setOpen(false));
    offBtn.addEventListener('click', turnOff);
    name.addEventListener('change', () => store.set(NAME_KEY, name.value.trim()));

    async function post(fields: Partial<Comment>): Promise<void> {
      const who = name.value.trim();
      store.set(NAME_KEY, who);
      try {
        const body = await request('/comments', key, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ thread, ...fields, ...(who ? { name: who } : {}) }),
        });
        comments.unshift(body.comment);
        render();
      } catch (err) {
        if (err instanceof HttpError && err.status === 401) { store.del(TOKEN_KEY); showKeyPanel('The passphrase changed. Enter the new one.'); }
        throw err;
      }
    }

    // Oldest pin is 1, so numbers stay put as new comments arrive.
    const pinNumbers = () => new Map(
      comments.filter(isPin).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((c, i) => [c.id, i + 1] as const),
    );

    function render(): void {
      const band = bandFor(window.innerWidth);
      const nums = pinNumbers();
      tab.textContent = `Feedback (${comments.length})`;

      list.replaceChildren();
      if (!comments.length) list.append(el('li', { className: 'rv-empty', textContent: 'No comments on this page yet.' }));
      for (const c of comments) {
        const n = nums.get(c.id);
        const bits = [c.name, fmt(c.createdAt), n ? `Pin ${n} · ${c.band}` : ''].filter(Boolean).join(' · ');
        const li = el('li', {}, [el('span', { className: 'rv-meta', textContent: bits }), el('p', { className: 'rv-text', textContent: c.text })]);
        if (n && c.band === band) {
          const show = el('button', { type: 'button', className: 'rv-btn', textContent: `Show pin ${n}` });
          show.addEventListener('click', () => showPin(c, n));
          li.append(show);
        } else if (n) {
          li.append(el('span', { className: 'rv-meta', textContent: `Placed on ${c.band}: resize the window to see it.` }));
        }
        list.append(li);
      }

      layer.querySelectorAll('.rv-pin:not(.rv-draft)').forEach((p) => p.remove());
      for (const c of comments) {
        const n = nums.get(c.id);
        if (!n || c.band !== band) continue;
        const pin = el('button', { type: 'button', className: 'rv-pin', textContent: String(n), 'aria-label': `Pin ${n}: ${c.text.slice(0, 80)}` });
        pin.dataset.id = c.id;
        pin.style.left = `${c.xPercent}%`;
        pin.style.top = `${c.yPercent}%`;
        pin.addEventListener('click', (e) => { e.stopPropagation(); openViewer(c, n); });
        layer.append(pin);
      }
      sizeLayer();
    }

    // ---------- popups (never native dialogs) ----------
    function closePop(): void {
      if (!pop) return;
      pop.remove();
      pop = null;
      layer.querySelectorAll('.rv-draft').forEach((d) => d.remove());
      if (reopenPanel) { reopenPanel = false; panel.hidden = false; }
    }
    function placePop(node: HTMLElement, xPct: number, yPct: number): void {
      closePop();
      pop = node;
      const w = layer.offsetWidth || window.innerWidth;
      const h = layer.offsetHeight || window.innerHeight;
      const x = (xPct / 100) * w;
      node.style.left = `${Math.max(8, Math.min(x + 18, w - Math.min(280, w - 32) - 8))}px`;
      node.style.top = `${(yPct / 100) * h + 18}px`;
      layer.append(node);
    }
    function openViewer(c: Comment, n: number): void {
      const shut = el('button', { type: 'button', className: 'rv-btn', textContent: 'Close' });
      const node = el('div', { className: 'rv-pop', role: 'dialog', 'aria-label': `Pin ${n}` }, [
        el('span', { className: 'rv-meta', textContent: [`Pin ${n}`, c.name, fmt(c.createdAt)].filter(Boolean).join(' · ') }),
        el('p', { className: 'rv-text', textContent: c.text }),
        el('div', { className: 'rv-row' }, [shut]),
      ]);
      shut.addEventListener('click', closePop);
      placePop(node, c.xPercent!, c.yPercent!);
      shut.focus();
    }
    function showPin(c: Comment, n: number): void {
      const pin = [...layer.querySelectorAll<HTMLElement>('.rv-pin')].find((p) => p.dataset.id === c.id);
      pin?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      openViewer(c, n);
    }
    function openComposer(xPct: number, yPct: number): void {
      const band = bandFor(window.innerWidth);
      const draft = el('span', { className: 'rv-pin rv-draft', textContent: '+' });
      draft.style.left = `${xPct}%`;
      draft.style.top = `${yPct}%`;
      const area = el('textarea', { id: 'dkm-review-pin-text', maxLength: 2000 });
      const save = el('button', { type: 'button', className: 'rv-btn rv-primary', textContent: 'Save pin', 'data-review-pin-save': '' });
      const cancel = el('button', { type: 'button', className: 'rv-btn', textContent: 'Cancel' });
      const msg = el('p', { className: 'rv-status', role: 'status' });
      const node = el('div', { className: 'rv-pop', role: 'dialog', 'aria-label': 'New pin' }, [
        el('label', { htmlFor: 'dkm-review-pin-text', textContent: `Pin comment (${band} layout)` }), area,
        el('div', { className: 'rv-row' }, [save, cancel]), msg,
      ]);
      cancel.addEventListener('click', closePop);
      save.addEventListener('click', async () => {
        if (!area.value.trim()) { msg.textContent = 'Write a comment first.'; area.focus(); return; }
        save.disabled = true;
        msg.textContent = 'Saving…';
        try {
          await post({ text: area.value, xPercent: xPct, yPercent: yPct, band });
          closePop();
        } catch (err) {
          msg.textContent = (err as Error).message;
          save.disabled = false;
        }
      });
      placePop(node, xPct, yPct);
      layer.append(draft);
      area.focus();
    }

    // ---------- placement mode ----------
    const pct = (v: number, total: number) => {
      const p = (v / (total || 1)) * 100;
      return Number.isFinite(p) ? Math.min(100, Math.max(0, Math.round(p * 100) / 100)) : 0;
    };
    const onPlaceClick: EventListener = (ev) => {
      const e = ev as MouseEvent;
      if ((e.target as Element | null)?.closest?.('.rv-hint, .rv-pop, .rv-panel, .rv-tab')) return;
      // Capture phase + preventDefault: a click on a real link or button places
      // the pin instead of navigating or submitting.
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const de = document.documentElement;
      const x = pct(e.clientX + window.scrollX, de.scrollWidth || window.innerWidth);
      const y = pct(e.clientY + window.scrollY, de.scrollHeight || window.innerHeight);
      stopPlacing();
      openComposer(x, y);
    };
    function startPlacing(): void {
      closePop();
      // The panel is full width on phones: hide it while placing, bring it back after.
      reopenPanel = !panel.hidden;
      panel.hidden = true;
      placing = true;
      document.documentElement.classList.add('rv-placing');
      hint.hidden = false;
      document.addEventListener('click', onPlaceClick, true);
    }
    function stopPlacing(): void {
      placing = false;
      document.documentElement.classList.remove('rv-placing');
      hint.hidden = true;
      document.removeEventListener('click', onPlaceClick, true);
    }
    cleanups.push(stopPlacing);
    const cancelPlacing = () => {
      stopPlacing();
      if (reopenPanel) { reopenPanel = false; panel.hidden = false; pinBtn.focus(); }
    };
    pinBtn.addEventListener('click', startPlacing);
    hintCancel.addEventListener('click', cancelPlacing);
    on(document, 'keydown', (e) => {
      if ((e as KeyboardEvent).key !== 'Escape') return;
      if (placing) cancelPlacing();
      else closePop();
    });

    add.addEventListener('click', async () => {
      if (!text.value.trim()) { status.textContent = 'Write a comment first.'; text.focus(); return; }
      add.disabled = true;
      status.textContent = 'Saving…';
      try {
        await post({ text: text.value });
        text.value = '';
        status.textContent = 'Comment added.';
      } catch (err) {
        status.textContent = (err as Error).message;
      }
      add.disabled = false;
    });

    setOpen(store.get(OPEN_KEY) === '1', false);
    render();
  }

  // ---------- start ----------
  const saved = store.get(TOKEN_KEY);
  if (!saved) showKeyPanel();
  else {
    try {
      showReview(saved, await fetchComments(saved));
    } catch (err) {
      if (err instanceof HttpError && err.status === 401) {
        store.del(TOKEN_KEY);
        showKeyPanel('The saved passphrase no longer works. Enter the current one.');
      } else {
        showReview(saved, []);
        const status = root.querySelector('.rv-status');
        if (status) status.textContent = `Couldn't load comments: ${(err as Error).message}`;
      }
    }
  }
  return { destroy };
}

/** Called by loader.ts. */
export function start(): Promise<Mounted> {
  const go = () => mountOverlay({ api: site.reviewApi });
  if (document.readyState === 'loading') {
    return new Promise((resolve) => document.addEventListener('DOMContentLoaded', () => resolve(go()), { once: true }));
  }
  return go();
}
