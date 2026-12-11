import type { APIRoute } from 'astro';
import { site } from '../data/site';

/* Hand-rolled: five static pages don't need an integration. Add a path here
   when a page is added (tests/dist.test.ts fails if one is missing). */
const paths = ['/', '/services/', '/approach/', '/about/', '/contact/'];

export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = astroSite ?? new URL(site.url);
  const urls = paths.map((p) => `  <url><loc>${new URL(p, origin).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
