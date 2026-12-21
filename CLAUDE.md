# DKM — dkm.pasadenaworks.com

Marketing site for Donyell Kennedy-McCullough's talent producing and booking
business. Built by James on her behalf; **she approves all copy and photos.**

- Spec: `docs/superpowers/specs/2026-11-12-dkm-site-design.md`
- Plan: `docs/superpowers/plans/2026-11-12-dkm-site.md`
- Visual source of truth (tokens, copy): `review/index.html` (a design
  mockup in the repo, not the removed review gate)

## Stack
Astro 7 static · Vitest · fonts self-hosted via `@fontsource` · GitHub Pages
(`thirstypig/dkm`) · Formspree contact form · DNS: Squarespace
Domains (`pasadenaworks.com`; `dkm` CNAME → `thirstypig.github.io`).

## Commands
`npm run dev` / `npm run preview` (port **3200**, strict — see
`~/Projects/MASTER-PORTS.md`; `npm run preview:stop` clears a stale daemon) ·
`npm test` · `npm run typecheck` · `npm run build` · `npm run e2e`
(Playwright, Chromium + WebKit phone, builds and serves the site itself).

## Hard rules
- **No pricing anywhere** on the site (tests enforce it).
- Title line is exactly `SVP, Artist & Talent Relations Strategy and Casting`.
  Never include LinkedIn's "(NOT HR)", and never the word "Former" (James's
  call, 2026-12-11, knowing it reads as a current role).
- **Public and indexable** since launch (2026-12-11, James's call, before
  Donyell's formal sign-off). Only the 404 is noindex. `robots.txt` allows all
  and names `/sitemap.xml`, which is hand-rolled in `src/pages/sitemap.xml.ts`:
  **add every new public page to `sitemapPaths()`** (dist tests fail if not).
- **PSA videos on About** (`src/data/psas.ts`): plain Instagram links, no embeds,
  only people named in Donyell's LinkedIn post. Copy says "for a political
  campaign" and never names the candidate (James's call; a test enforces it).
- **Blog:** one post is live (`why-bookings-fail`). `tests/schedule.test.ts` lists
  the approved slugs: add the slug there when approving another.
- **Blog, Credits, Press publish flags:** posts in `src/content/blog/*.md`
  (`draft: true` = never built; `draft: false` = built from its `date` on, Los
  Angeles time, published by `publish-posts.yml`); `published` in `src/data/credits.ts` and
  `src/data/press.ts`. Donyell approves before any flag flips. Credits/Press
  come from public research and are unverified.
- **SEO head** lives in `src/layouts/Base.astro`: canonical, Open Graph,
  Twitter card, JSON-LD (Person + ProfessionalService). Share image is
  `public/og.png`, rendered from `brand/og-card.html` (serve repo root, screenshot
  the `.card` at 1200x630). Re-render it if her name or title line changes.
- **Landing pages** (two service pages, Who She Works With): copy and a
  `published` flag per page in `src/data/landing.ts`; sitemap and links follow
  it. Public since 2026-12-12 (James's call, before Donyell's approval).
- **Analytics:** GA4 (`gaMeasurementId` in `site.ts`) loads only after the
  visitor accepts, only on the live hostname (`src/scripts/analytics.ts`). Never
  send form contents to it. If collection changes, update `/privacy/`.
- **Reviewer-only feedback: Nodding** (since 2026-12-21; replaces the
  2026-12-19 overlay): `src/features/nodding/loader.ts`, inlined by Astro into
  every page from `Base.astro`. It adds Nodding's script
  (nodding.pasadenaworks.com, site key `dkm`, "Reviewers only" on) only after
  `?review` (remembered; `?review=off` forgets), for someone signed in to
  Nodding, or on a page opened from Nodding's sign-in email. **Public visitors
  never contact Nodding** (an e2e test checks it), so the privacy page needs no
  change. Reviewers sign in with an email link; who may review and comment
  resolving are in Nodding's admin. Tests stub Nodding's script and never call it.
- The old `dkm-review` Worker (`worker/`, KV `dkm-review-COMMENTS`, which was
  empty) is retired: read-only, kept two weeks, then James decides about
  deleting it. Its `REVIEW_KEY` secret **never goes in the repo, the site or
  chat**, and is no longer handed to anyone.
- Photos: only Donyell, only from `src/assets/photos/`. No children, other
  talent, or third-party images. **Never repeat a photo or an outfit** across the
  site: `tests/photos.test.ts` maps each file to its look. No spare looks remain.
- Employer logos on Home (`EmployerLogos.astro`) are the one exception to "no
  third-party images" (James's call): work history only, always under "Previously".
- Copy in American English.
- **Reading level:** prose on every page and post scores grade 10 to 12
  (`tests/reading-level.test.ts`). Start from Donyell's LinkedIn wording; claim
  nothing it doesn't support. Posts are in her first person, pages in third.

## Current status (2026-12-19)
Live and public, ahead of Donyell's sign-off (James's call). Merged through PR #27:
reviewer-only feedback overlay (#24), the rest of the design review except the
PSA line on Home (#26), Playwright end-to-end tests (#27). Waiting on James: a
live test comment via `?review`, then sending Donyell the review link and the
approval checklist. Waiting on Donyell: 23 draft posts, Credits, Press, logo
hyphen, PSA line. Full picture in `STATUS.md`.

## Traps
- **GA4 settings passed to `gtag('config')` were ignored** (cookie domain, ad
  signals), so cookies landed on `pasadenaworks.com` and withdrawing consent could
  not delete them. Set them with `gtag('set', …)` and check cookies on the live site.
- **Check CSS at phone width while scrolled, and between 820 and 1200px.** A
  pinned (`sticky`) portrait covered the About bio on phones, and `.ph` dropped the
  side padding of `.wrap` at tablet widths. Both were live, and neither shows in a
  top-of-page screenshot. Set only `padding-top`/`padding-bottom` on `.wrap` pages.
- A failed-script error from `analytics.test.ts` (happy-dom, googletagmanager) is
  expected noise; read the pass/fail counts.
- **Pages HTTPS cert never issues** if the custom domain was saved before DNS
  resolved. Fix: `gh api -X PUT repos/thirstypig/dkm/pages -F cname=null`,
  then set `cname=dkm.pasadenaworks.com` again; approved within seconds.
- Auto mode blocks publish-type commands (`gh repo create`, `wrangler
  deploy`); ask James to run them with `!`.
- Screenshot/browser tools write into `.playwright-mcp/` (git-ignored).
- **`astro preview` goes to the background when it detects an agent**, so
  Playwright's `webServer` saw it "exit early". The e2e config runs it with
  `--ignore-lock` (stays in the foreground). Stop a stray one with
  `npm run preview:stop`.
- **Stacked PRs + squash merge conflict.** After merging the lower PR, replay
  the next one with `git rebase --onto origin/main <old-lower-commit> <branch>`
  and force-push with `--force-with-lease`.

## Status file
STATUS.md is read by Jimmy's claude.ai assistant as the source of truth.
Whenever a change affects scope, stack, hosting, URLs, shipped features, open
bugs, or next phases, update the relevant STATUS.md section and the Last
updated date in the SAME commit as the change. Never leave STATUS.md stale
after a push.

## Status handoff

At the end of every session where anything changed (code, decisions, or plans), update STATUS.md: bump Last updated, rewrite the TL;DR, move finished items to Shipped recently, and refresh In progress / Next up / Needs Jimmy. Commit it with the session's other changes and push. Never put secrets, API keys, env values, passwords, or client/patient personal details in STATUS.md. Assume this file is public.

## npm note
The shared `~/.npm` cache has an unwritable entry on this machine. If an
install fails with EACCES / `edgesOut`, add `--cache .superpowers/npm-cache`.

---

<!-- Vibe Coding Playbook sections, added 2026-11-30. Where a rule here conflicts with a rule above, the rule above wins and a note says so. -->

## Project
- Stack: Astro 7 static site, TypeScript, Vitest (with happy-dom and the Astro Container API), fonts via `@fontsource`, deployed to GitHub Pages by `.github/workflows/deploy.yml`. Contact form posts to Formspree.
- Layout: `src/pages/` (one thin route file per page), `src/components/`, `src/layouts/Base.astro`, `src/data/` (`site.ts` is the single source for names, links and the form id), `src/scripts/` (client scripts), `src/styles/`, `tests/`.
- Run the app: `npm run dev` (port 3200). Production check: `npm run build` then `npm run preview`.
- Run the tests: `npm test` (Vitest, `tests/`), `npm run typecheck`. CI (`.github/workflows/ci.yml`) runs test, typecheck and build.
- End-to-end: `npm run e2e` (Playwright, `e2e/`, outside requests intercepted in `e2e/fixtures.ts`). `.playwright-mcp/` is only screenshot output from the browser tool. See `docs/setup-plan.md`.

## Communication rules
- End every task with a summary of 5 lines or fewer: what changed, what was tested and how, what is NOT tested, risks, and decisions needed from me.
- Don't dump long logs or full files unless I ask.
- When you need my input, ALWAYS use the AskUserQuestion tool. Never ask open-ended questions in chat.
- Before any non-trivial change, state your assumptions in one line. Ask first if a wrong guess would waste real time.
- Start bigger tasks in plan mode.

## Testing rules
- Before building a feature, turn each acceptance criterion in the spec into a test, and show me the test list first.
- Tests must fail before the feature exists and pass after it's built.
- Never edit a test just to make it pass without telling me why.
  - Exception already written into "Hard rules" above: launching (removing noindex, robots disallow, the gate and the overlay) is meant to break tests, and updating them is part of that deliberate change. Still say which tests changed and why.
- Every user-facing feature or page change needs a Playwright check of its main flow.
  - Add or extend a spec in `e2e/` and run `npm run e2e`. If a flow isn't covered, say "NOT tested end to end" in the summary rather than skipping the line.
- Run the full test suite and show me the results before saying a task is done.

## Architecture rules
Adapted to Astro's file-based routing (see `docs/decisions.md`).
- Feature logic lives in its own component, data module or script (for example `src/components/ContactForm.astro` with `src/scripts/inquiry-form.ts`), or in `src/features/<name>/` once a feature needs more than one file. Route files in `src/pages/` stay thin and stay where the router needs them. Never move a route file to satisfy this rule.
- Never import from another feature's internals, only from its public component or exported functions.
- Shared code lives in `src/layouts/`, `src/styles/` (tokens) and `src/data/site.ts`. There is no `/shared` folder; do not create one.
- Ask me before changing anything outside the current feature, and always before touching the noindex/robots setup.
- New features get a new component or module, not more code added to an existing one.

## Workflow rules
- Commit after every working step with a clear message.
  - Work on a branch and open a PR rather than committing to `main`, since a push to `main` deploys the live site.
- Before finishing, list the files you touched and what else could be affected.
- Never put secrets in code. Use `.env`, and make sure it's in `.gitignore`.
  - The Formspree form id and the GA4 measurement id are public by design (both ship in the built site); they are not secrets.
- Add logging to new features.
  - This is a static site with no server of its own; see `docs/setup-plan.md` for what logging means here.
- Read `docs/decisions.md` before changing architecture, and add a line for each new decision.

## Second-opinion review
- When I ask for a review, review as if you didn't write the code. Report only bugs, security holes, or data-loss risks, each tied to a spec requirement or a failing test. No style nitpicks.
- External reviewers (like Codex) are read-only. Only Claude Code edits code.

## Lessons learned
- 2026-11-30: Asked an open-ended question in chat instead of using AskUserQuestion. Every question goes through the tool.
