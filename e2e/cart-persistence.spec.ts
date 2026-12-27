import { test, expect } from '@playwright/test';

const PRODUCT_NAME = 'Classic Bibimbap';

test('keeps cart items when navigating between pages', async ({ page }) => {
  await page.goto('/catalog');

  const productCard = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: PRODUCT_NAME }),
  });

  await expect(productCard).toBeVisible();

  await productCard.getByRole('button', { name: `Add ${PRODUCT_NAME} to cart` }).click();

  await expect(page.getByRole('button', { name: 'Shopping cart, 1 item' })).toBeVisible();

  await page.getByRole('link', { name: 'KIMCHI', exact: true }).click();

  await expect(page.getByRole('link', { name: 'MENU', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Shopping cart, 1 item' }).click();

  await page.getByRole('link', { name: 'VIEW CART' }).click();

  const cartItem = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: PRODUCT_NAME }),
  });

  await expect(cartItem).toBeVisible();
  await expect(cartItem.getByText('1', { exact: true })).toBeVisible();
  await expect(cartItem.getByText('€13.90', { exact: true }).last()).toBeVisible();

  const orderSummary = page.getByRole('complementary', {
    name: 'ORDER SUMMARY',
  });

  await expect(orderSummary).toContainText('€13.90');
});
