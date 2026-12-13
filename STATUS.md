# STATUS — DKM
Last updated: 2026-12-13
TL;DR: LIVE and public since 2026-12-11 (PRs #2–#4 merged): indexable, full SEO head, FAQ page, contact form verified. The first blog post is live; the other 23, Credits and Press wait for Donyell's approval. Search Console verified, sitemap submitted. Next: Donyell's review.

## What it is
Marketing site for Donyell Kennedy-McCullough's talent producing and booking business, for producers, networks, brands, agencies and creator-led shows that need Black guests and talent. It presents her as "SVP, Artist & Talent Relations Strategy and Casting" (REVOLT, TV One, BET, Telepictures), without "Former" by Jimmy's call; "fractional" lives in the services copy, not her title. It is NOT a pricing page (no pricing anywhere) or a CMS. Built by James on her behalf.

## Stack & hosting
- Astro 7 static site, TypeScript strict, fonts self-hosted via @fontsource.
- Tests: Vitest (156) with the Astro Container API and happy-dom.
- GitHub Pages via Actions (deploys on push to `main`, gated on typecheck and tests), custom domain with enforced HTTPS (certificate auto-renews).
- DNS: Squarespace Domains, `dkm` subdomain points at GitHub Pages.
- Contact form: Formspree (connected; submissions emailed by Formspree).
- SEO: canonical URLs, Open Graph + Twitter card with a branded 1200x630 share image, JSON-LD (Person + ProfessionalService), hand-rolled `/sitemap.xml`, `robots.txt` allows all.

## URLs
- Site: https://dkm.pasadenaworks.com
- Repo: https://github.com/thirstypig/dkm

## Shipped recently
- 2026-12-13: Blog is public with one post, "Why Bookings Fail" (moved up from January 5, James's call). Footer, sitemap and RSS link it. The other 23 stay drafts; the next slot is February 2, 2027.
- 2026-12-13: Page headings line up with the content below them on desktop and tablet (side padding was being dropped).
- 2026-12-13: About describes the PSAs as work "for a political campaign" and no longer names the candidate (James's call).
- 2026-12-13: Fixed About on phones: the portrait stayed pinned while scrolling and covered the bio.
- 2026-12-13: About links six of the get-out-the-vote PSAs on Instagram, labeled by name: Jane Fonda, Samuel L. Jackson, George Lopez, Cedric the Entertainer, D.L. Hughley, Kym Whitley (James's call; he is telling Donyell). Not linked: BreZ and Antonio Villaraigosa (no video found) and Yvette Nicole Brown (the video found may not be one of Donyell's).
- 2026-12-12: Talent Producing, Talent Booking and Who She Works With are public, in the sitemap and linked from Services and Home (Jimmy's call, so Donyell can review them on the site).
- 2026-12-12: Google Analytics 4 (property "DKM - Donyell Kennedy-McCullough" in the Thirsty Pig account), loaded only after a visitor accepts a small banner. Advertising features off; sent inquiries count as `generate_lead`. New `/privacy/` page and a "Cookie settings" link in the footer.
- 2026-12-12: Home "Previously" strip shows REVOLT, TV One, BET and Telepictures as one-color logos instead of text (James's call). No permission from the companies; Donyell still to confirm she is fine with it.
- 2026-12-12: One look per page, no repeated photos or outfits: Home Ebony, Services rainbow scarf, Approach floral blazer, About bookshelf (collage removed), Contact striped scarf. A test enforces it. The other two Ebony portraits are kept in the repo, unused. About now names four of the PSA participants from her LinkedIn post.
- 2026-12-11: LinkedIn icon beside Instagram in the header (desktop top right; phone menu).
- 2026-12-11: Two Ebony Power 100 portraits from her LinkedIn: curtain portrait opens the Approach page, step-and-repeat replaces the selfie on Contact. 800px web copies; originals from Donyell would be sharper.
- 2026-12-11: About opens with a three-photo collage (bookshelf, floral blazer, striped scarf); Services uses the rainbow-scarf portrait. No unused solo photos remain, so new pages need new photos from Donyell.
- 2026-12-11: Blog schedule: 24 posts written, one dated on each first Tuesday from January 5, 2027 to December 5, 2028. All are still drafts. An approved post publishes itself on its date (`publish-posts.yml`, daily check, log in `docs/publish-log.md`).
- 2026-12-11: Copy pass on every page and all 24 scheduled posts: polished prose at reading grade 10 to 12, based on Donyell's LinkedIn wording. About now includes her management company (1992 to 2006) and the 2026 get-out-the-vote PSAs, linked to her own LinkedIn post (James's call, before Donyell's sign-off). Scheduled posts are written in her first person.
- 2026-12-11: Fixed phone layout on Contact, About and Approach: they stayed two narrow columns instead of stacking.
- 2026-12-11: IMDb added to the profile links (footer, Contact, search profile data). Seven of the 24 scheduled posts are now numbered lists.
- 2026-12-11: YouTube link removed from the footer, Contact page and search profile data (videos not relevant).
- 2026-12-11: Per-page SEO: typed WebPage node (AboutPage, ContactPage, FAQPage) with breadcrumbs on every page, a WebSite node, no canonical on the 404.
- 2026-12-11: Went live: PRs #2, #3, #4 merged and deployed; review Worker and KV namespace deleted.
- 2026-12-11: Launch PR: review gate, overlay and Worker code removed; indexable (404 stays noindex); SEO head, share card, sitemap; keyword page titles; "Former" dropped from her title.
- 2026-12-11: Contact form verified end to end on the live site: a test inquiry was delivered by email. Formspree's spam filter caught two earlier test submissions that used a dummy address.
- 2026-12-11: Fixes PR: menu button tap target 44px, nav stays listed on phones without JavaScript, deploy runs typecheck.
- 2026-12-11: Playbook PR #1 merged (rules in CLAUDE.md, docs/decisions.md, setup plan, spec template).
- 2026-11-12: Formspree inquiry form, DKM monogram logo and favicon, five-page site (Home, Services, How She Works, About, Contact) plus 404.

## In progress
- PR B (`content/blog-faq`): FAQ page (public, FAQPage structured data); blog system (Markdown in `src/content/blog/`, RSS at `/blog/rss.xml`, BlogPosting data) with drafts for Donyell; Credits (20 items) and Press (5 items) from public-source research, not built until she confirms. Footer "More" links appear per section as each goes public.
- To publish: a post → set `draft: false` in its file (it waits for its date); Credits/Press → set `published: true` in `src/data/credits.ts` / `src/data/press.ts`. Sitemap, footer and RSS follow automatically. Drafts and hidden pages render under `npm run dev` for preview.

## Open issues / blockers
- Live before Donyell's formal sign-off on copy and photos (Jimmy's call).
- The title line without "Former" reads as a current role; her REVOLT tenure may have ended.
- The logo reads "Kennedy McCullough" (no hyphen); the site text and share card use the hyphen.
- No end-to-end browser tests; Playwright is not installed (plan in `docs/setup-plan.md`).
- All five distinct looks are in use; any new page or photo slot needs a new solo photo from Donyell.

## Next up
### P1 — launch (Jimmy)
1. Tell Donyell the site is public: it launched without her sign-off, and the title reads as a current SVP role (her own concept doc says "Former Senior Vice President").
2. ~~Merge PR #2 → #3 → #4~~ Done 2026-12-11; live checks passed (robots, sitemap, titles, canonical, no gate).
3. Check the share card in LinkedIn Post Inspector and run Google's Rich Results Test on home and `/faq/`.
4. Form verified 2026-12-11: inquiries reach Jimmy's Formspree account inbox. Decide whether to also forward them to Jimmy's main inbox and/or Donyell (Gmail filter on `from:formspree.io`, or a paid Formspree plan for multiple To addresses). Check Formspree's Spam tab regularly: it caught the first two test submissions.
5. ~~Delete the review Worker and its KV namespace~~ Done 2026-12-11.
6. ~~Google Search Console~~ Verified and `sitemap.xml` submitted 2026-12-11; verification meta tag kept in `Base.astro`. Home is on Google. Indexing requested 2026-12-12 for all nine main pages (not `/privacy/`); recheck the Pages report in about a week.

### P2 — content and approvals (Donyell)
1. Review the live site copy, photos and FAQ.
2. Name spelling and logo hyphen; if it changes, re-render `public/og.png` from `brand/og-card.html`.
3. Approve or edit the 23 remaining blog drafts in `src/content/blog/` (next one due February 2, 2027). `draft: false` schedules a post for its date; one approved after its date goes live right away. If nothing is approved for 60 days, GitHub may pause the job: `gh workflow enable publish-posts.yml`.
4. Confirm Credits (20) and Press (5) from `docs/research/2026-12-11-public-credits.md`; fill BET, Telepictures and REVOLT gaps and her REVOLT end date; pick the TV One title wording; then `published: true`.
5. ~~Decide on analytics~~ GA4 added 2026-12-12 with consent. Review the `/privacy/` wording.
6. Review the three new pages, now live: Talent Producing, Talent Booking, Who She Works With. To hide one, set `published: false` in `src/data/landing.ts`.

### P3 — later
1. Playwright end-to-end tests for the contact form and mobile nav (`docs/setup-plan.md`).
2. Google Business Profile for local search, if she wants it.
3. Work her own stories, newsletter and LinkedIn posts into the scheduled blog posts.
4. Check the Formspree plan's monthly submission cap before inquiries grow.
5. Optional designer pass on the logo (still a working draft).
6. Per-post share images once posts are published.

## Recent decisions
- 2026-12-11: Launched publicly before Donyell's sign-off. Why: Jimmy's call.
- 2026-12-11: Title line drops "Former". Why: Jimmy's call, accepting it reads as current.
- 2026-12-11: Hand-rolled sitemap, branded share card instead of a photo. Why: five pages need no dependency; no unapproved photo in social previews.
- 2026-11-30: Playbook folder rules adapted for Astro's file-based routing. Why: a `/features` folder can't hold Astro route files.
- 2026-11-12: Muted text darkened from #8A8780 to #6F6C65. Why: WCAG AA contrast.

## Needs Jimmy
- Everything under P1 above, starting with telling Donyell.
- Send Donyell the P2 items to approve.
