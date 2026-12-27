import { test, expect } from '@playwright/test';

const PRODUCT_NAME = 'Classic Bibimbap';

async function addProductToCart(page: import('@playwright/test').Page) {
  await page.goto('/catalog');

  const productCard = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: PRODUCT_NAME }),
  });

  await expect(productCard).toBeVisible();

  await productCard.getByRole('button', { name: `Add ${PRODUCT_NAME} to cart` }).click();
}

test.describe('Shopping cart', () => {
  test('adds a product to the cart', async ({ page }) => {
    await addProductToCart(page);

    await page.goto('/cart');

    const cartItem = page.getByRole('article').filter({
      has: page.getByRole('heading', { name: PRODUCT_NAME }),
    });

    await expect(cartItem).toBeVisible();
    await expect(cartItem.getByText('1', { exact: true })).toBeVisible();

    await expect(cartItem.getByText('€13.90', { exact: true }).last()).toBeVisible();

    const orderSummary = page.getByRole('complementary', {
      name: 'ORDER SUMMARY',
    });

    await expect(orderSummary).toBeVisible();
    await expect(orderSummary).toContainText('€13.90');
  });

  test('changes product quantity and updates the total', async ({ page }) => {
    await addProductToCart(page);

    await page.goto('/cart');

    const cartItem = page.getByRole('article').filter({
      has: page.getByRole('heading', { name: PRODUCT_NAME }),
    });

    await expect(cartItem).toBeVisible();

    await cartItem
      .getByRole('button', {
        name: `Increase ${PRODUCT_NAME} quantity`,
      })
      .click();

    await expect(cartItem.getByText('2', { exact: true })).toBeVisible();

    await expect(cartItem.getByText('€27.80', { exact: true })).toBeVisible();

    const orderSummary = page.getByRole('complementary', {
      name: 'ORDER SUMMARY',
    });

    await expect(orderSummary).toContainText('€27.80');

    await cartItem
      .getByRole('button', {
        name: `Decrease ${PRODUCT_NAME} quantity`,
      })
      .click();

    await expect(cartItem.getByText('1', { exact: true })).toBeVisible();

    await expect(cartItem.getByText('€13.90', { exact: true }).last()).toBeVisible();

    await expect(orderSummary).toContainText('€13.90');
  });
});
