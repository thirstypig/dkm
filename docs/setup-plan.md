# Setup plan (Vibe Coding Playbook, 2026-11-30)

Plans only. Nothing here has been executed.

## 1. Testing plan

**What exists:** Vitest with happy-dom and the Astro Container API, 10 test files in `tests/` (73 tests passing on 2026-11-30) (pages, layout, contact form, behavior, brand, contrast, config, built `dist/` output, site data, review overlay), plus the Worker's own tests in `worker/test/`. CI runs test, typecheck and build on every push and PR. **Playwright is not installed as a test dependency**; the Playwright browser tool has been used for screenshots only.

**Install:** `@playwright/test` as a dev dependency, Chromium plus WebKit (WebKit stands in for iPhone Safari, likely common among visitors arriving from Instagram). Run against `npm run build && npm run preview` on port 3200, the same output GitHub Pages serves. Add it to `ci.yml` as a separate job after the build.

**First flows to cover, in order:**
1. **Contact inquiry:** fill in and submit the form on `/contact/` with the Formspree request intercepted (never a real submission), and confirm the success state; then the error state when the request fails.
2. **Navigation, including the mobile menu:** at phone width, open the menu (`src/scripts/menu.ts`), visit every page, and confirm each loads with its heading and no console errors.
3. **Search-engine hiding:** every built page carries the noindex meta and `/robots.txt` disallows all. (Already unit-tested against `dist/`; a browser check confirms what is actually served.)
4. **Review gate (pre-launch only):** the gate blocks the page until the passphrase is entered, and the overlay can place a comment with the Worker call intercepted. Delete this test at launch along with the gate.

## 2. Module isolation plan

Astro's router needs the route files where they are, so this is about extracting logic, never moving `src/pages/*`.

**Current map:**

| Feature | Where it lives |
|---|---|
| Contact form | `src/components/ContactForm.astro` + `src/scripts/inquiry-form.ts` |
| Navigation / mobile menu | `src/components/Header.astro` + `src/scripts/menu.ts` |
| Brand mark | `src/components/Logo.astro` |
| Call-to-action band | `src/components/CtaBand.astro` |
| Review gate + overlay | `public/review/` + `src/data/review.ts` + `worker/` |
| Shared | `src/layouts/Base.astro`, `src/styles/`, `src/data/site.ts`, `src/components/Footer.astro` |
| Page copy | inline in each `src/pages/*.astro` (51–85 lines each) |

**Migration order (lowest risk first):**
1. Nothing urgent: the site is small and already split by component. Leave it until a feature needs more than one file.
2. If page copy starts changing often during Donyell's review, move each page's copy into a data module (for example `src/data/copy/services.ts`) so copy edits never touch markup. The route file keeps rendering it.
3. Group the review gate's pieces under one clearly named place (or document them together) so the launch-day removal is one checklist, not a hunt. This one matters: leaving half the gate behind at launch is the likeliest mistake.

**What could break:** the tests in `pages.test.ts` and `dist.test.ts` assert on rendered output, so moving copy into data modules should keep them green; if they go red, the rendered output changed. The deploy workflow builds from `main`, so every merge is a live change.

## 3. Logging plan

**Honest scope:** this is a static site with no server of its own, so there is no application log to add to.

**What is possible:**
- **Build time:** the GitHub Actions log already records test, typecheck and build output. Nothing to add beyond keeping failures loud.
- **Client errors:** at most, a small `window.onerror` / `unhandledrejection` handler. There is nowhere to send reports without adding a third-party service or a Worker endpoint, and any third-party script is a privacy and approval question for Donyell. Recommend: none until launch, then decide.
- **Contact form:** Formspree's own dashboard records submissions and failures. The site should keep showing a clear error to the visitor when a submission fails (already part of the form's behavior); that is the user-facing "log".
- **Review Worker:** Cloudflare's Worker logs (`wrangler tail`, observability on) cover the comment API: refused keys and added comments, never comment text. The overlay logs `[dkm-review]` lines to the reviewer's console only.

**Never log:** visitor names, emails or message text from the inquiry form anywhere outside Formspree.
