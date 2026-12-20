# Setup plan (Vibe Coding Playbook, 2026-11-30)

Plans only. Nothing here has been executed.

## 1. Testing plan

**What exists:** Vitest with happy-dom and the Astro Container API, 10 test files in `tests/` (73 tests passing on 2026-11-30) (pages, layout, contact form, behavior, brand, contrast, config, built `dist/` output, site data, review overlay), plus the Worker's own tests in `worker/test/`. CI runs test, typecheck and build on every push and PR. **Playwright is not installed as a test dependency**; the Playwright browser tool has been used for screenshots only.

**Done (2026-12-19):** `@playwright/test` with Chromium (desktop) and WebKit at iPhone 13 size, in `e2e/`, run by `npm run e2e` against `astro build` + `astro preview --ignore-lock` on port 3200 (the flag keeps preview in the foreground; Astro otherwise backgrounds it when it detects an agent). CI runs it as its own `e2e` job. Every outside request is intercepted in `e2e/fixtures.ts`: never a real Formspree submission, Worker call or Google request.

**Flows covered:**
1. **Contact:** success and error states with Formspree routed; the service pages' inquiry button preselects the service.
2. **Navigation:** every sitemap page loads with one `h1` and no console errors; at phone width the menu opens and reaches every nav page; footer links are tappable 12px above and below their text.
3. **Indexing:** `/robots.txt` allows all and names the sitemap; the 404 is noindex, Home is not.
4. **Review overlay:** public pages never load it; with `?review` and a mocked Worker, a wrong passphrase errors, a comment posts to the page's thread, a pin on a link doesn't navigate, and "Turn off review" sticks after reload.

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
