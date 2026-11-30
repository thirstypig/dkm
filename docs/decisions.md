# Decisions

One line per architecture decision: date, decision, why. Newest at the bottom. Read this before changing architecture. The full design is in `docs/superpowers/specs/2026-11-12-dkm-site-design.md`.

- 2026-11-12: Astro 7 static site on GitHub Pages, fonts self-hosted via `@fontsource`, contact form via Formspree, no backend (spec §3, §8). Mirrors the sibling sites (pasadenaworks, minmeychang).
- 2026-11-12: `src/data/site.ts` is the single source for names, links and the Formspree form id; an empty id renders a "not connected yet" notice instead of a form that silently fails (spec §10.1).
- 2026-11-12: Hidden from search engines until Donyell approves: noindex on every page, `robots.txt` disallow-all, no sitemap, enforced by tests (spec §10.2, CLAUDE.md "Hard rules").
- 2026-11-12: Pre-launch review gate and comment overlay (`public/review/`, `src/data/review.ts`) with comments stored by the `dkm-review` Cloudflare Worker (`worker/`). Not security; removed at launch (CLAUDE.md "Hard rules").
- 2026-11-30: Vibe Coding Playbook added (`CLAUDE.md`). Its "each feature in /features/<name>, shared code in /shared" rule was adapted for Astro's file-based routing: feature logic lives in components, data modules and scripts (or `src/features/<name>/` when a feature needs several files); route files in `src/pages/` stay thin and stay where the router needs them; shared code stays in `src/layouts/`, `src/styles/` and `src/data/site.ts`.
