import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { serve } from './serve-dist.mjs';

const port = 1490;
const server = await serve(port);
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.DEKO_TEST_BROWSER });
  for (const [lang, heading, button] of [['en', 'Projects', 'Take the tour'], ['fa', 'پروژه‌ها', 'تور با دِکو']]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 820 }, colorScheme: 'light' });
    await page.goto(`http://127.0.0.1:${port}`);
    if (lang === 'fa') await page.getByRole('button', { name: 'Switch to Persian' }).click();
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    await page.locator('.welcome-art img').evaluate(img => img.decode());
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: fileURLToPath(new URL(lang === 'en' ? '../website/workspace.png' : '../website/workspace-fa.png', import.meta.url)) });
    await page.getByRole('button', { name: button, exact: true }).click();
    await page.locator('[data-tour-active="choose-folder"]').waitFor();
    await page.locator('.live-card img').evaluate(img => img.decode());
    await page.screenshot({ path: fileURLToPath(new URL(`../website/tour-${lang}.png`, import.meta.url)) });
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
}
