import { test, expect } from '@playwright/test';

test('user can switch between light and dark themes', async ({ page }) => {
  await page.goto('/');

  const themeButton = page.getByRole('button', {
    name: 'Switch to dark theme',
  });

  const pageBody = page.locator('body');

  await expect(themeButton).toBeVisible();

  await expect(page.locator('html')).toHaveAttribute('theme', 'light');
  await expect(pageBody).toHaveCSS('background-color', 'rgb(246, 242, 234)');

  await themeButton.click();

  const lightThemeButton = page.getByRole('button', {
    name: 'Switch to light theme',
  });

  await expect(lightThemeButton).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('theme', 'dark');
  await expect(pageBody).toHaveCSS('background-color', 'rgb(36, 37, 34)');

  await lightThemeButton.click();

  await expect(themeButton).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('theme', 'light');
  await expect(pageBody).toHaveCSS('background-color', 'rgb(246, 242, 234)');
});
