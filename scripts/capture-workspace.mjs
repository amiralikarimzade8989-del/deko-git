import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { serve } from './serve-dist.mjs';

const port = 1490;
const server = await serve(port);
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.DEKO_TEST_BROWSER });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`http://127.0.0.1:${port}`);
  await page.getByRole('heading', { name: 'Projects', exact: true }).waitFor();
  await page.locator('.welcome-art img').evaluate(img => img.decode());
  await page.screenshot({ path: fileURLToPath(new URL('../website/workspace.png', import.meta.url)) });
} finally {
  await browser?.close();
  server.close();
}
