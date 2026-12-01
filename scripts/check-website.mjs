import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { copy } from '../website/copy.mjs';

const root = new URL('../release/website/', import.meta.url);
const version = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).version;
const filename = `DeKo-Git-${version}-windows-x64-setup.exe`;
const types = { html: 'text/html; charset=utf-8', css: 'text/css', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = new URL('.' + (path.endsWith('/') ? path + 'index.html' : path), root);
    if (!file.href.startsWith(root.href)) throw new Error('Outside site directory');
    const mime = types[file.pathname.split('.').at(-1)];
    if (mime) res.setHeader('content-type', mime);
    if (path.endsWith('.exe')) res.setHeader('content-disposition', `attachment; filename="${filename}"`);
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = process.env.DEKO_SITE_URL || `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.DEKO_TEST_BROWSER });
  const errors = [];
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(url);
    for (const [lang, dir] of [['en', 'ltr'], ['fa', 'rtl']]) {
      const c = copy[lang];
      await page.getByRole('heading', { name: c.title, exact: true }).waitFor();
      assert.equal(await page.locator('html').getAttribute('dir'), dir);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.equal(await page.getByRole('link', { name: c.download }).count(), 2);
      await page.getByRole('link', { name: c.watch }).click();
      assert.equal(new URL(page.url()).hash, '#tour');
      await page.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
      await page.getByText(c.questions[0][0], { exact: true }).click();
      assert.equal(await page.getByText(c.questions[0][1], { exact: true }).isVisible(), true);
      if (width === 1280) {
        const response = await page.request.get(await page.getByRole('link', { name: c.download }).first().getAttribute('href').then(path => new URL(path, url).href));
        assert.equal(response.status(), 200);
        const data = await response.body();
        assert.equal(data.subarray(0, 2).toString(), 'MZ');
        const shaLink = await page.getByRole('link', { name: c.checksum }).getAttribute('href');
        const sums = await page.request.get(new URL(shaLink, url).href);
        assert.equal(sums.status(), 200);
        const actual = createHash('sha256').update(data).digest('hex');
        assert.ok((await sums.text()).includes(`${actual}  ${filename}`));
      }
      await page.locator('.language').click();
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log(`English and Persian desktop/mobile site checks passed. Both EXE links match SHA-256. ${url}`);
} finally {
  await browser?.close();
  server.close();
}
