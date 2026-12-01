import { test, expect } from '@playwright/test';
import { liveSteps, tourScenes } from '../../src/features/live-tour-steps';

test('home, search, and one-click Persian interface', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choose a folder', exact: true })).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Search workspace' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search projects or actions' }).fill('branch');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Work paths' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Switch to Persian' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'پروژه‌ها', exact: true })).toBeVisible();
});

test('a new user can choose a folder locally and connect GitHub without a client ID', async ({ page }) => {
  await page.addInitScript(() => {
    let signedIn = false;
    let pollCount = 0;
    const account = { login: 'test-account', name: 'Test User', email: 'test@example.invalid' };
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      unregisterCallback: () => {},
      metadata: { currentWebview: { label: 'main' }, currentWindow: { label: 'main' } },
      invoke: async (command: string) => {
        switch (command) {
          case 'profile': return { settings: signedIn ? { github: account.login } : {}, recent: [], activity: [] };
          case 'git_info': return 'git version test';
          case 'plugin:dialog|open': return 'C:/example/my-folder';
          case 'project': throw { code: 'not_repository', message: 'This is an ordinary folder.' };
          case 'github_start': return null;
          case 'github_poll':
            if (++pollCount >= 2) { signedIn = true; return { state: 'connected', account }; }
            return { state: 'code', code: 'ABCD-1234' };
          default: return null;
        }
      },
    };
  });
  await page.goto('/');
  await page.getByRole('dialog', { name: 'Interactive tour with Deku' }).getByRole('button', { name: 'Later', exact: true }).click();
  await expect(page.getByText('Git detected', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Choose a folder', exact: true }).click();
  const create = page.getByRole('dialog', { name: 'Create project' });
  await expect(create.getByRole('textbox')).toHaveValue('C:/example/my-folder');
  await expect(create.getByText('Initial work path')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Take the tour', exact: true }).click();
  const tour = page.getByRole('dialog', { name: 'Interactive tour with Deku' });
  const accountStep = liveSteps.findIndex(step => step.target === 'github-account');
  await tour.getByRole('combobox').selectOption(String(accountStep));
  await expect(page.locator('[data-tour-active="github-account"]')).toBeVisible();
  await page.getByRole('button', { name: 'Connect GitHub account', exact: true }).click();
  const signIn = page.getByRole('dialog', { name: 'Sign in to GitHub' });
  await expect(tour).toHaveCount(0);
  await expect(signIn.getByRole('button', { name: 'Continue with GitHub' })).toHaveClass(/tour-form-target/);
  await signIn.getByRole('button', { name: 'Continue with GitHub' }).click();
  await expect(signIn.getByText('ABCD-1234')).toBeVisible();
  await expect(signIn.getByRole('button', { name: 'Copy code and open GitHub' })).toHaveClass(/tour-form-target/);
  await expect(page.getByText('@test-account · GitHub')).toBeVisible();
  await expect(signIn).toHaveCount(0);
  await expect(page.locator('[data-tour-active="github-account"]')).toBeVisible();
});

test('the Persian tour follows live controls, handles a missing project, and remembers dismissal', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      unregisterCallback: () => {},
      metadata: { currentWebview: { label: 'main' }, currentWindow: { label: 'main' } },
      invoke: async (command: string, args?: { key?: string; value?: string }) => {
        if (command === 'profile') return { settings: JSON.parse(localStorage.getItem('test-preferences') ?? '{}'), recent: [], activity: [] };
        if (command === 'git_info') return 'git version test';
        if (command === 'setting' && args?.key) {
          const settings = JSON.parse(localStorage.getItem('test-preferences') ?? '{}');
          localStorage.setItem('test-preferences', JSON.stringify({ ...settings, [args.key]: args.value }));
        }
        return null;
      },
    };
  });
  await page.goto('/');
  const walk = page.getByRole('dialog', { name: 'تور زنده با دِکو' });
  await page.getByRole('button', { name: 'Switch to Persian' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  for (const [index, step] of liveSteps.entries()) {
    await expect(walk.getByRole('heading', { name: step.title[1], exact: true })).toBeVisible();
    const scene = walk.locator('img');
    await expect(scene).toHaveAttribute('src', '/deku/' + tourScenes[step.page] + '.webp');
    await expect.poll(() => scene.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const needsRepo = ['history', 'branches', 'online', 'changes'].includes(step.page) && step.target !== 'nav-changes';
    const key = needsRepo ? 'project-needed' : step.target === 'project-tab' ? 'choose-folder' : step.target;
    const target = page.locator(`[data-tour="${key}"]`).first();
    const spotlight = page.locator(`[data-tour-active="${key}"]`);
    await expect(spotlight).toBeVisible();
    await expect.poll(async () => {
      const targetBox = await target.boundingBox();
      const spotBox = await spotlight.boundingBox();
      return Boolean(targetBox && spotBox && Math.abs(targetBox.x - spotBox.x - 5) < 1 &&
        Math.abs(targetBox.y - spotBox.y - 5) < 1);
    }).toBe(true);
    await expect(page.locator('.live-pointer')).toBeVisible();
    await expect.poll(async () => {
      const targetBox = await target.boundingBox();
      const cardBox = await walk.boundingBox();
      if (!targetBox || !cardBox) return false;
      const x = targetBox.x + targetBox.width / 2;
      const y = targetBox.y + targetBox.height / 2;
      return x < cardBox.x || x > cardBox.x + cardBox.width || y < cardBox.y || y > cardBox.y + cardBox.height;
    }).toBe(true);
    if (index === 0) {
      await page.screenshot({ path: testInfo.outputPath('tour-persian.png') });
      await page.setViewportSize({ width: 850, height: 640 });
    }
    if (step.target === 'create-project') {
      await target.click();
      await expect(page.getByRole('dialog', { name: 'ساخت پروژه' })).toBeVisible();
      await expect(walk).toHaveCount(0);
      await expect(page.locator('.tour-form-target')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(spotlight).toBeVisible();
    }
    if (index < liveSteps.length - 1) await walk.getByRole('button', { name: 'بعدی', exact: true }).click();
  }
  await walk.getByRole('button', { name: 'پایان تور', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'با دکو یاد بگیر', exact: true })).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'جست‌وجوی درس‌ها' });
  await search.fill('commit');
  await expect(page.getByText('نسخهٔ ذخیره‌شده (Commit)', { exact: true })).toBeVisible();
  await search.fill('حل تعارض');
  const conflict = page.getByText('ترکیب مسیرها و حل تعارض', { exact: true });
  await expect(conflict).toBeVisible();
  await conflict.locator('xpath=ancestor::details').getByRole('button', { name: 'باز کردن در حالت پیشرفته' }).click();
  await expect(page.getByRole('button', { name: 'مسیرهای کار', exact: true })).toHaveAttribute('aria-current', 'page');
  const coach = page.getByRole('complementary', { name: 'نکتهٔ دِکو' });
  await expect(coach.locator('img')).toHaveAttribute('src', '/deku/paths.webp');
  await coach.getByRole('button', { name: 'توضیح این صفحه' }).click();
  await expect(page.locator('#lesson-branches')).toHaveAttribute('open', '');
  await expect(page.locator('#lesson-branches').getByText('مثال قدم‌به‌قدم', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('گیت آماده است', { exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.welcome-art img')).toHaveAttribute('src', '/deku/hero.webp');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.screenshot({ path: testInfo.outputPath('deku-home.png') });
  await page.getByRole('button', { name: 'تور با دِکو', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('history loads after an in-progress Git read releases the repository', async ({ page }) => {
  await page.addInitScript(() => {
    let count = 0;
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {
      transformCallback: () => 1,
      unregisterCallback: () => {},
      metadata: { currentWebview: { label: 'main' }, currentWindow: { label: 'main' } },
      invoke: async (command: string, args?: { request?: { kind?: string } }) => {
        switch (command) {
          case 'profile': return { settings: { welcomeTour: 'deku-live-tour-v1' }, recent: [], activity: [] };
          case 'git_info': return 'git version test';
          case 'plugin:dialog|open': return 'C:/example/project';
          case 'project': return { path: 'C:/example/project', bare: false, trusted: true, kind: 'worktree' };
          case 'status': return { branch: 'main', oid: 'abc', upstream: null, ahead: 0, behind: 0, stashes: 0, state: 'idle', files: [] };
          case 'git_operation':
            if (args?.request?.kind === 'history') {
              if (++count < 3) throw { code: 'busy', message: 'A Git operation is already running on this repository.' };
              return { text: ['abc', '', 'Tester', '2026-01-01T10:00:00Z', 'HEAD -> main', 'First version', ''].join('\0') };
            }
            return { text: '' };
          default: return null;
        }
      },
    };
  });
  await page.goto('/');
  await page.getByText('Git detected', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Choose a folder', exact: true }).click();
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await expect(page.getByRole('button', { name: /First version/ })).toBeVisible();
  await expect(page.getByText('A Git operation is already running on this repository.')).toHaveCount(0);
});
