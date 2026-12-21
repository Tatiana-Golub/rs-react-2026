import { expect, test, type Page } from '@playwright/test';
import {
  emptySearchResponse,
  firstPage,
  rick,
  rickSearchResults,
  secondPage,
  rickSearchResultsPageTwo,
} from './fixtures/characters';
import { CharactersPageObject } from './pages/CharactersPageObject';

async function mockCharacterApi(page: Page) {
  await page.route('**/api/character**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/api/character/183')) {
      await route.fulfill({ json: rick });
      return;
    }

    if (url.pathname.endsWith('/api/character')) {
      const search = url.searchParams.get('name')?.toLowerCase();
      const pageNumber = Number(url.searchParams.get('page') ?? '1');

      if (search === 'rick') {
        await route.fulfill({
          json: pageNumber === 2 ? rickSearchResultsPageTwo : rickSearchResults,
        });
        return;
      }

      if (search) {
        await route.fulfill({
          status: 404,
          json: emptySearchResponse,
        });
        return;
      }

      if (pageNumber > 3 || pageNumber < 1) {
        await route.fulfill({
          status: 404,
          json: emptySearchResponse,
        });
        return;
      }

      await route.fulfill({
        json: pageNumber === 2 ? secondPage : firstPage,
      });
      return;
    }

    await route.fulfill({
      status: 404,
      json: emptySearchResponse,
    });
  });
}

test.beforeEach(async ({ page }) => {
  await mockCharacterApi(page);
});

test('paginates the character list and supports browser back navigation', async ({ page }) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto();

  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
  await charactersPage.expectPageInfo(1, 3);

  await charactersPage.next();

  await expect(page).toHaveURL(/page=2/u);
  await charactersPage.expectPageInfo(2, 3);
  await expect(page.getByRole('listitem').filter({ hasText: 'Summer Smith' })).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/page=1/u);
  await charactersPage.expectPageInfo(1, 3);
  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
});

test('opens and closes character details while preserving query parameters', async ({ page }) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto('/characters?page=2&search=rick');

  await charactersPage.openCharacter('Rick Sanchez');

  await expect(page).toHaveURL(/\/characters\/183\?page=2&search=rick/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('Citadel of Ricks')).toBeVisible();

  await charactersPage.closeDetails();

  await expect(page).toHaveURL('/characters?page=2&search=rick');
  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
});

test('searches characters and resets pagination', async ({ page }) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto('/characters?page=3');

  await charactersPage.search('rick');

  await expect(page).toHaveURL('/characters?page=1&search=rick');
  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Morty Smith' })).not.toBeVisible();
});

test('shows an empty state when search returns no characters', async ({ page }) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto();
  await charactersPage.search('morty');

  await expect(page).toHaveURL('/characters?page=1&search=morty');
  await expect(page.getByText('No characters found.')).toBeVisible();
  await expect(charactersPage.pagination).not.toBeVisible();
});

test('hides pagination when the result contains only one page', async ({ page }) => {
  await page.route('**/api/character?*', async (route) => {
    const url = new URL(route.request().url());

    if (url.searchParams.get('name') === 'single') {
      await route.fulfill({
        json: {
          info: {
            count: 1,
            pages: 1,
            next: null,
            prev: null,
          },
          results: [rick],
        },
      });
      return;
    }

    await route.fallback();
  });

  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto();
  await charactersPage.search('single');

  await expect(page).toHaveURL('/characters?page=1&search=single');
  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
  await expect(charactersPage.pagination).not.toBeVisible();
});

test('opens a character directly by URL and survives page reload', async ({ page }) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto('/characters/183?page=2&search=rick');

  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

  await page.reload();

  await expect(page).toHaveURL(/\/characters\/183\?page=2&search=rick/u);
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
});

test('shows an error for a page that does not exist and links to the first page', async ({
  page,
}) => {
  const charactersPage = new CharactersPageObject(page);

  await charactersPage.goto('/characters?page=999');

  await expect(page.getByText('Page not found.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the first page' })).toHaveAttribute(
    'href',
    '/characters?page=1',
  );

  await page.getByRole('link', { name: 'Go to the first page' }).click();

  await expect(page).toHaveURL('/characters?page=1');
  await expect(page.getByRole('listitem').filter({ hasText: 'Rick Sanchez' })).toBeVisible();
});

test('shows the 404 page for an unknown route and returns to characters', async ({ page }) => {
  await page.goto('/no-such-page');

  await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Page Not Found' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to Characters' }).click();

  await expect(page).toHaveURL('/characters?page=1');
  await expect(page.getByRole('heading', { name: 'Rick and Morty Characters' })).toBeVisible();
});
