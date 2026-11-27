import { test, expect } from '@playwright/test';

test('home shell, command palette, and Persian appearance', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Open project Use a folder/ })).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Search workspace' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search projects or actions' }).fill('branch');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Work paths' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Language').selectOption('fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'تنظیمات', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: /پوسته/ }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('onboarding opens from the first-run home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Set up DeKo Git', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Git must be installed', { exact: false })).toBeVisible();
});
