import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { publishedPosts } from '../data/blog';
import { credits } from '../data/credits';
import { press } from '../data/press';
import { publishedLanding } from '../data/landing';

/* Hand-rolled. Every public page must be listed here; tests/dist.test.ts
   compares this against every built page and fails if one is missing. */
export function sitemapPaths(): string[] {
  return [
    '/', '/services/', '/approach/', '/about/', '/contact/', '/faq/', '/privacy/',
    ...publishedLanding.map((p) => p.path),
    ...(publishedPosts.length ? ['/blog/', ...publishedPosts.map((p) => `/blog/${p.slug}/`)] : []),
    ...(credits.published ? ['/credits/'] : []),
    ...(press.published ? ['/press/'] : []),
  ];
}

export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = astroSite ?? new URL(site.url);
  const urls = sitemapPaths().map((p) => `  <url><loc>${new URL(p, origin).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
