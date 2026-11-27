import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  timeout: 60_000,
  testDir: './tests/ui',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:1420', viewport: { width: 1280, height: 820 }, launchOptions: { executablePath: process.env.DEKO_TEST_BROWSER } },
  webServer: { command: process.env.DEKO_TEST_DIST ? 'node scripts/serve-dist.mjs 1420' : 'npm run dev', url: 'http://127.0.0.1:1420', reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
