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
  console.log('Windows WebView2 and real Git IPC smoke passed.');
} finally {
  await browser?.close().catch(() => {});
  run.kill();
  try { rmSync(root,{ recursive:true, force:true, maxRetries:3 }); } catch { /* WebView2 may still be releasing profile files. */ }
}
