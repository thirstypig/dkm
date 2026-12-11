# STATUS — DKM
Last updated: 2026-12-11
TL;DR: The five-page site goes public when the launch PR merges: review gate removed, indexable, full SEO head (canonical, social cards, structured data, sitemap). Contact form verified with a live test submission. PR B adds an FAQ page (live) plus a blog, Credits and Press that stay unbuilt until Donyell approves them.

## What it is
Marketing site for Donyell Kennedy-McCullough's talent producing and booking business, for producers, networks, brands, agencies and creator-led shows that need Black guests and talent. It presents her as "SVP, Artist & Talent Relations Strategy and Casting" (REVOLT, TV One, BET, Telepictures), without "Former" by Jimmy's call; "fractional" lives in the services copy, not her title. It is NOT a pricing page (no pricing anywhere) or a CMS. Built by James on her behalf.

## Stack & hosting
- Astro 7 static site, TypeScript strict, fonts self-hosted via @fontsource.
- Tests: Vitest (76) with the Astro Container API and happy-dom.
- GitHub Pages via Actions (deploys on push to `main`, gated on typecheck and tests), custom domain with enforced HTTPS (certificate auto-renews).
- DNS: Squarespace Domains, `dkm` subdomain points at GitHub Pages.
- Contact form: Formspree (connected; submissions emailed by Formspree).
- SEO: canonical URLs, Open Graph + Twitter card with a branded 1200x630 share image, JSON-LD (Person + ProfessionalService), hand-rolled `/sitemap.xml`, `robots.txt` allows all.

## URLs
- Site: https://dkm.pasadenaworks.com
- Repo: https://github.com/thirstypig/dkm

## Shipped recently
- 2026-12-11: Launch PR: review gate, overlay and Worker code removed; indexable (404 stays noindex); SEO head, share card, sitemap; keyword page titles; "Former" dropped from her title.
- 2026-12-11: Contact form verified end to end on the live site (Formspree accepted a marked TEST submission; inbox delivery to be confirmed by Jimmy).
- 2026-12-11: Fixes PR: menu button tap target 44px, nav stays listed on phones without JavaScript, deploy runs typecheck.
- 2026-12-11: Playbook PR #1 merged (rules in CLAUDE.md, docs/decisions.md, setup plan, spec template).
- 2026-11-12: Formspree inquiry form, DKM monogram logo and favicon, five-page site (Home, Services, How She Works, About, Contact) plus 404.

## In progress
- PR B (`content/blog-faq`): FAQ page (public, FAQPage structured data); blog system (Markdown in `src/content/blog/`, RSS at `/blog/rss.xml`, BlogPosting data) with 3 drafts for Donyell; Credits (20 items) and Press (5 items) from public-source research, not built until she confirms. Footer "More" links appear per section as each goes public.
- To publish: a post → set `draft: false` in its file; Credits/Press → set `published: true` in `src/data/credits.ts` / `src/data/press.ts`. Sitemap, footer and RSS follow automatically. Drafts and hidden pages render under `npm run dev` for preview.

## Open issues / blockers
- Launched before Donyell's formal sign-off on copy and photos (Jimmy's call).
- The title line without "Former" reads as a current role; her REVOLT tenure may have ended.
- The logo reads "Kennedy McCullough" (no hyphen); the site text and share card use the hyphen.
- The `dkm-review` Worker and its KV namespace are still deployed on Cloudflare until Jimmy deletes them.
- No end-to-end browser tests; Playwright is not installed (plan in `docs/setup-plan.md`).

## Next up
1. Donyell reviews the 3 blog drafts, the FAQ, and the Credits/Press lists (gaps: BET, Telepictures and REVOLT credits; which TV One title she prefers).
2. Submit the sitemap in Google Search Console once live.
3. Confirm name spelling and final logo with Donyell.

## Recent decisions
- 2026-12-11: Launched publicly before Donyell's sign-off. Why: Jimmy's call.
- 2026-12-11: Title line drops "Former". Why: Jimmy's call, accepting it reads as current.
- 2026-12-11: Hand-rolled sitemap, branded share card instead of a photo. Why: five pages need no dependency; no unapproved photo in social previews.
- 2026-11-30: Playbook folder rules adapted for Astro's file-based routing. Why: a `/features` folder can't hold Astro route files.
- 2026-11-12: Muted text darkened from #8A8780 to #6F6C65. Why: WCAG AA contrast.

## Needs Jimmy
- Merge PR #2 (fixes), then the launch PR. Merging the launch PR is what makes the site public.
- Confirm the TEST inquiry email arrived (name "TEST — ignore (James)").
- Delete the Cloudflare Worker: `npx wrangler@4 delete --name dkm-review`, then the `dkm-review-COMMENTS` KV namespace in the dashboard.
- Add the site to Google Search Console and submit `/sitemap.xml`.
- Send Donyell the blog drafts (`src/content/blog/`) and the credits research (`docs/research/2026-12-11-public-credits.md`) to approve.
