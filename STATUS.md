# STATUS — DKM
Last updated: 2026-12-19
TL;DR: LIVE and public at https://dkm.pasadenaworks.com, ahead of Donyell's sign-off (Jimmy's call). Service pages, privacy page, GA4 with consent and the first blog post (published 2026-12-14) are up; design review shipped except the PSA line on Home, which needs Donyell. Reviewer-only feedback is moving to Nodding (opened with `?review`; Donyell signs in with an email link, no passphrase), and Playwright end-to-end tests run on every PR (#27). Next: Jimmy tests Nodding on the site, adds Donyell in Nodding's admin, then shares the review link and the checklist with her.

## What it is
Marketing site for Donyell Kennedy-McCullough's talent producing and booking business, for producers, networks, brands, agencies and creator-led shows that need Black guests and talent. NOT a pricing page (no pricing anywhere) or a CMS. Built by James on Donyell's behalf.

## Stack & hosting
- Astro 7 static site, TypeScript strict. No backend or database.
- GitHub Pages: a push to `main` deploys after typecheck and tests. HTTPS enforced.
- DNS: Squarespace Domains. Contact form: Formspree.
- Analytics: GA4, loaded only after a visitor accepts, so it undercounts.
- Tests: Vitest (194), including the review Worker; Playwright end-to-end (17 checks on Chromium and WebKit phone).
- Review comments: Nodding (nodding.pasadenaworks.com, site `dkm`), loaded only in review mode. The old `dkm-review` Worker is retired (read-only).

## URLs
- Site: https://dkm.pasadenaworks.com
- Repo: https://github.com/thirstypig/dkm

## Shipped recently
- 2026-12-30: Nodding's panel shows this site's version, build and last update.
- 2026-12-19: Playwright end-to-end tests (`npm run e2e`, own CI job): contact form, phone menu and every page, tap areas, indexing, and the review overlay with a mocked Worker.
- 2026-12-19: Rest of the design review: the service pages' inquiry buttons preselect that service on Contact; 44px tap areas on arrow and footer links; Home cards go straight to the service pages; Who She Works With in the footer; Read links and an inquiry band on the blog list.
- 2026-12-19: Reviewer-only feedback overlay: comments and pins per page, opened with `?review`, stored in the `dkm-review` Worker behind a passphrase; public visitors load only a 2.6 KB loader (#24).
- 2026-12-13: Design review fixes: Home shows the pitch and inquiry button on the first phone screen; inquiry buttons near the top of Services, About and the three landing pages; landing copy links to the related pages; smaller cookie banner with 44px buttons (#22).
- 2026-12-13: First blog post, "Why Bookings Fail" (#20). Page headings line up on desktop and tablet (#20).
- 2026-12-13: About links six PSA videos by name and describes them as work "for a political campaign", candidate not named (#19, #20). The portrait no longer covers the bio on phones (#19).
- 2026-12-12: Talent Producing, Talent Booking and Who She Works With are public; GA4, consent banner and privacy page (#16, #17). Indexing requested for nine pages (#18).
- 2026-12-12: Employer logos on Home (#15). One photo and outfit per page (#14).
- 2026-12-11: Public launch: SEO, FAQ, copy pass, 24 posts written, monthly publishing job (#2 to #13).
- 2026-11-12: First version with the inquiry form.

## In progress
- Nothing.

## Open issues / blockers
- Donyell has not approved the live copy, photos, employer logos or first post.
- The title line has no "Former", so it reads as a current role.
- The logo has no hyphen (Kennedy McCullough); the text does.
- PSA links open the candidate's Instagram. No links yet for BreZ, Antonio Villaraigosa or Yvette Nicole Brown.
- A live inquiry has not been tried since GA4 was added (end-to-end tests cover the form with Formspree mocked).
- No unused photos: any new photo slot needs a new solo photo.

## Next up
1. P1 (Jimmy): see "Needs Jimmy".
2. P2 (Donyell): approve the 23 remaining posts (next date February 2, 2027), Credits (20) and Press (5); settle the hyphen, REVOLT end date and TV One title.
3. P2, last design review item: PSA line on Home (needs Donyell).
4. P3: Google Business Profile, per-post share images, logo designer pass, Formspree monthly cap.

To publish a post, set `draft: false` and add its slug to `tests/schedule.test.ts`. Credits and Press use `published` in `src/data/`. If no post is approved for 60 days, GitHub may pause the job: `gh workflow enable publish-posts.yml`.

## Recent decisions
- 2026-12-19: Reviewer-only feedback overlay on the live site; Worker needs a secret on every request.
- 2026-12-13: PSA candidate not named; one post published early, so January has none.
- 2026-12-12: GA4 with opt-in consent; landing pages public before approval.
- Full log with reasons: `docs/decisions.md`.

## Needs Jimmy
- Add Donyell as an approver in Nodding's admin (site `dkm`), then send her `https://dkm.pasadenaworks.com/?review`. She signs in with an email link; there is no passphrase.
- Share the approval checklist with Donyell; it is private to Jimmy.
- Choose who receives form inquiries, and check Formspree's Spam tab.
- Read the privacy page wording (no lawyer has).
- Run LinkedIn Post Inspector and Google's Rich Results Test on Home and `/faq/`.
- Recheck Search Console around December 19.
