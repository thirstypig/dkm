# STATUS — DKM
Last updated: 2026-11-30
TL;DR: The five-page site is built and live behind a review password, hidden from search, waiting on Donyell's review of copy, photos and name spelling. After her feedback comes launch; meanwhile the playbook PR awaits Jimmy's review.

## What it is
Marketing site for Donyell Kennedy-McCullough's talent producing and booking business, for producers, networks, brands, agencies and creator-led shows that need Black guests and talent. It presents her as "Former SVP, Artist & Talent Relations Strategy and Casting" (REVOLT, TV One, BET, Telepictures); "fractional" lives in the services copy, not her title. It is NOT a pricing page (no pricing anywhere), a credits/portfolio site (Credits page deferred), a blog, or a CMS. Built by James on her behalf; she approves all copy and photos before launch.

## Stack & hosting
- Astro 7 static site, TypeScript strict, fonts self-hosted via @fontsource.
- Tests: Vitest (72) with the Astro Container API and happy-dom; Worker tests via `node --test` (9).
- GitHub Pages via Actions (deploys on push to `main`), custom domain with enforced HTTPS (certificate auto-renews).
- DNS: Squarespace Domains, `dkm` subdomain points at GitHub Pages.
- Contact form: Formspree (connected; submissions emailed by Formspree).
- Review comments: a Cloudflare Worker (`dkm-review`) with KV storage, CORS locked to the site.

## URLs
- Site (pre-launch, password-gated, hidden from search): https://dkm.pasadenaworks.com
- Repo: https://github.com/thirstypig/dkm

## Shipped recently
- 2026-11-12: Pin mode hides the feedback panel so the page can be tapped.
- 2026-11-12: Feedback overlay note no longer implies comments are private.
- 2026-11-12: Pre-launch review layer: password gate, slide-out feedback sidebar, click-to-place pins.
- 2026-11-12: Formspree inquiry form connected, with honeypot, keep-input-on-failure, and a not-connected state.
- 2026-11-12: DKM monogram logo (header, footer, hero) and favicon.
- 2026-11-12: Hidden from search: noindex on every page, robots.txt disallow-all, no sitemap.
- 2026-11-12: Five-page site (Home, Services, How She Works, About, Contact) plus 404, from the approved design spec.

## In progress
- Donyell's review of copy, photos and name spelling via the feedback overlay.
- Playbook PR (#1, `setup/playbook`): adds the playbook rules to CLAUDE.md, `docs/decisions.md`, the spec template and `docs/setup-plan.md`, plus this STATUS.md handoff. Docs only; awaiting Jimmy's review.

## Open issues / blockers
- The password gate is not security: the hash ships in public JavaScript and the repo is public.
- The comment Worker accepts direct (non-browser) requests; no delete/moderation except the Cloudflare dashboard.
- The logo reads "Kennedy McCullough" (no hyphen); logo files are marked as a working draft.
- Deferred minor items from final review: the not-connected notice sits below the fields; phones without JavaScript can't open the menu; the menu button tap target is about 34px; deploy skips the typecheck.
- No end-to-end browser tests; Playwright is not installed (plan in `docs/setup-plan.md`).

## Next up
1. Collect and apply Donyell's feedback.
2. Confirm name spelling and final logo with her (designer pass optional).
3. Launch: remove the gate, overlay and Worker; remove the robots.txt block, then the noindex tag; add a sitemap; update the tests that guard these.
4. Credits page once she supplies an approved list.

## Recent decisions
- 2026-11-30: Playbook folder rules adapted for Astro's file-based routing; page files stay thin and where the router needs them. Why: a `/features` folder can't hold Astro route files.
- 2026-11-12: Added a password gate and feedback overlay after first shipping with no gate. Why: the owner asked for it.
- 2026-11-12: Muted text darkened from #8A8780 to #6F6C65. Why: WCAG AA contrast.
- 2026-11-12: Hidden from search until Donyell approves, enforced by tests. Why: she approves all copy before launch.
- 2026-11-12: Astro static site on GitHub Pages with Formspree, no backend. Why: mirrors the sibling sites.

## Needs Jimmy
- Review and merge the playbook PR #1. After merging, run `git checkout -- MASTER-PORTS.md` in your checkout before pulling (it has a local edit that would block the pull).
- Get Donyell's review and her answer on the name spelling and logo.
- Deploy-type commands (`wrangler deploy`, `gh repo create`) must be run by Jimmy; auto mode blocks them.
