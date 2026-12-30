import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://dkm.pasadenaworks.com',

  // Sitemap is hand-rolled in src/pages/sitemap.xml.ts (no integration).

  // Fail on a busy port instead of quietly taking the next one. 3200 comes
  // from ~/Projects/MASTER-PORTS.md; a busy reserved port means a stale
  // server (`npm run preview:stop`), never something to route around.
  vite: {
    // For Nodding's version line (src/features/nodding/loader.ts).
    define: {
      __BUILD_NUMBER__: JSON.stringify(process.env.GITHUB_WORKFLOW === 'Deploy to GitHub Pages' ? process.env.GITHUB_RUN_NUMBER ?? '' : ''),
      __BUILT_AT__: JSON.stringify(new Date().toISOString()),
    },
    server: { strictPort: true },
    preview: { strictPort: true },
  },
});
