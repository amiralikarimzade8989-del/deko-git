import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const executable = resolve(process.argv[2] ?? 'src-tauri/target/release/deko-git.exe');
const root = mkdtempSync(join(tmpdir(), 'deko-smoke-'));
const profile = join(root, 'webview');
const repo = join(root, 'پروژه sample');
mkdirSync(repo);
const port = Number(process.env.DEKO_SMOKE_PORT ?? 9339);
const debug = `http://127.0.0.1:${port}`;
const git = (args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
const run = spawn(executable, [], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'], env: {
  ...process.env,
  WEBVIEW2_USER_DATA_FOLDER: profile,
  DEKO_WORKSPACE_DATA_DIR: join(root, 'app-data'),
  GH_CONFIG_DIR: join(root, 'github-cli'),
  WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`,
} });
let browser;
let errors = '';
run.stderr.setEncoding('utf8').on('data', chunk => { errors = (errors + chunk).slice(-4000); });
try {
  for (let n = 0; n < 60; n++) {
    if (run.exitCode !== null) throw Error(`DeKo Git exited with ${run.exitCode}. ${errors}`);
    try { if ((await fetch(debug + '/json/version')).ok) break; } catch { /* Wait for the app. */ }
    await new Promise(done => setTimeout(done, 500));
  }
  browser = await chromium.connectOverCDP(debug);
  const [context] = browser.contexts();
  if (!context) throw Error('WebView2 returned no browser context.');
  const page = context.pages()[0] ?? await context.waitForEvent('page', { timeout: 15_000 });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const tour = page.getByRole('dialog', { name: 'Interactive tour with Deku' });
  await tour.getByRole('heading', { name: 'Choose a folder', exact: true }).waitFor({ timeout: 15_000 });
  await page.locator('[data-tour-active="choose-folder"]').waitFor();
  await tour.locator('img[src="/deku/folder.webp"]').evaluate(image => image.decode());
  await tour.getByRole('button', { name: 'Next', exact: true }).click();
  await page.locator('[data-tour-active="create-project"]').waitFor();
  await page.getByRole('button', { name: /Create project/ }).click();
  await page.getByRole('dialog', { name: 'Create project', exact: true }).locator('.tour-form-target').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('[data-tour-active="create-project"]').waitFor();
  await tour.getByRole('button', { name: 'Later', exact: true }).click();
  await page.waitForFunction(async () => (await window.__TAURI_INTERNALS__.invoke('profile')).settings.welcomeTour === 'deku-live-tour-v1');
  await page.getByRole('heading', { name: 'Projects', exact: true }).waitFor({ timeout: 15_000 });
  await page.getByText('Git detected', { exact: true }).waitFor({ timeout: 15_000 });
  git(['init', '-b', 'main', '--template=']);
  git(['config', 'commit.gpgsign', 'false']);
  const path = await page.evaluate(async (folder) => {
    const ipc = window.__TAURI_INTERNALS__.invoke;
    const opened = await ipc('project', { request: { mode: 'open', folder } });
    if (opened.trusted) throw Error('New repository was unexpectedly trusted.');
    try { await ipc('status', { path: opened.path }); throw Error('Trust gate failed'); }
    catch (error) { if (error?.code !== 'trust') throw error; }
    await ipc('trust', { path: opened.path, enabled: true });
    return opened.path;
  }, repo);
  writeFileSync(join(repo, '-نسخه.txt'), 'DeKo smoke test\n');
  await page.evaluate(async (path) => {
    const ipc = window.__TAURI_INTERNALS__.invoke;
    const op = request => ipc('git_operation', { path, request });
    const status = await ipc('status', { path });
    if (status.branch !== 'main' || status.oid !== null || status.files[0]?.path !== '-نسخه.txt') throw Error(JSON.stringify(status));
    await op({ kind:'setIdentity', a:'DeKo fixture', b:'fixture@example.invalid', confirmed:true });
    await op({ kind:'stage', paths:['-نسخه.txt'] });
    await op({ kind:'commit', a:'Save version', confirmed:true });
    await op({ kind:'branch', a:'draft', checked:true, confirmed:true });
    const now = await ipc('status', { path });
    if (now.branch !== 'draft' || now.files.length) throw Error(JSON.stringify(now));
  }, path);
  if (git(['log','-1','--format=%s']) !== 'Save version') throw Error('Commit did not reach the real repository.');
  writeFileSync(join(repo, '-نسخه.txt'), 'DeKo smoke test with a new edit\n');
  await page.reload();
  await page.getByRole('button', { name: /پروژه sample/ }).click();
  await page.locator('[data-tour="version-name"]').waitFor();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Take the tour', exact: true }).click();
  const stepSelector = tour.getByRole('combobox', { name: 'Jump to a tour step' });
  for (const [title, target] of [
    ['Inspect a changed file', 'changed-file'],
    ['Choose files for this version', 'choose-change'],
    ['Name this version', 'version-name'],
    ['Save a version', 'save-version'],
    ['Read a version’s details', 'saved-version'],
    ['Make a separate work path', 'create-branch'],
  ]) {
    const option = await stepSelector.locator('option').filter({ hasText: title }).getAttribute('value');
    await stepSelector.selectOption(option);
    const highlighted = page.locator(`[data-tour-active="${target}"]`);
    try {
      await highlighted.waitFor();
    } catch (error) {
      const shown = await page.locator('.main').innerText().catch(() => '');
      throw new Error(`The ${target} highlight did not appear. Page errors: ${pageErrors.join(' | ')}\n${shown}`, { cause: error });
    }
    const a = await highlighted.boundingBox();
    const b = await page.locator(`[data-tour="${target}"]`).first().boundingBox();
    if (!a || !b || Math.abs(b.x - a.x - 5) > 1 || Math.abs(b.y - a.y - 5) > 1) {
      throw Error(`The tour did not point at the real ${target} control.`);
    }
  }
  await tour.getByRole('button', { name: 'Later', exact: true }).click();
  console.log('Windows WebView2 and real Git IPC smoke passed.');
  if (process.env.DEKO_SMOKE_GITHUB === '1') {
    await page.evaluate(async () => {
      const ipc = window.__TAURI_INTERNALS__.invoke;
      await ipc('github_start');
      try {
        for (let attempt = 0; attempt < 30; attempt++) {
          const progress = await ipc('github_poll');
          if (progress.state === 'code' && /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(progress.code)) return;
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        throw Error('GitHub did not return a device code.');
      } finally { await ipc('github_cancel'); }
    });
    console.log('GitHub returned a device code and sign-in was cancelled without connecting an account.');
  }
} finally {
  await browser?.close().catch(() => {});
  run.kill();
  try { rmSync(root,{ recursive:true, force:true, maxRetries:3 }); } catch { /* WebView2 may still be releasing profile files. */ }
}
