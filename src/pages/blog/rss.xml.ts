import type { APIRoute } from 'astro';
import { site } from '../../data/site';
import { publishedPosts } from '../../data/blog';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* RSS 2.0 of published posts only. Valid (empty) before the first post. */
export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = astroSite ?? new URL(site.url);
  const items = publishedPosts
    .map((p) => {
      const link = new URL(`/blog/${p.slug}/`, origin).href;
      return `  <item>\n    <title>${esc(p.frontmatter.title)}</title>\n    <link>${link}</link>\n    <guid>${link}</guid>\n    <pubDate>${new Date(`${p.frontmatter.date}T12:00:00Z`).toUTCString()}</pubDate>\n    <description>${esc(p.frontmatter.description)}</description>\n  </item>`;
    })
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>DKM — ${esc(site.name)}</title>
  <link>${new URL('/blog/', origin).href}</link>
  <description>Notes on talent booking and talent producing.</description>
  <language>en-us</language>
${items}
</channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml' } });
};
