import { defineConfig, devices } from '@playwright/test';

// End-to-end checks against the built site (`astro build` + `astro preview`),
// the same output GitHub Pages serves. Every outside request is intercepted in
// e2e/fixtures.ts: these tests never reach Formspree, Google or the review Worker.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3200',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    // WebKit at iPhone size stands in for iPhone Safari (visitors from Instagram).
    { name: 'webkit-phone', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    // --ignore-lock keeps preview in the foreground: Astro otherwise backgrounds
    // it when it detects an agent, and Playwright reads that as the server dying.
    command: 'npm run build && npx astro preview --port 3200 --ignore-lock',
    url: 'http://localhost:3200',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
