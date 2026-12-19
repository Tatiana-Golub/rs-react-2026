import { expect, type Page } from '@playwright/test';

export class CharactersPageObject {
  constructor(private readonly page: Page) {}

  async goto(path = '/characters?page=1') {
    await this.page.goto(path);
  }

  get searchInput() {
    return this.page.getByRole('searchbox', { name: 'Search characters' });
  }

  get searchButton() {
    return this.page.getByRole('button', { name: 'Search' });
  }

  get nextButton() {
    return this.page.getByRole('button', { name: 'Next' });
  }

  get previousButton() {
    return this.page.getByRole('button', { name: 'Previous' });
  }

  get pagination() {
    return this.page.getByRole('navigation', {
      name: 'Character list pagination',
    });
  }

  async search(value: string) {
    await this.searchInput.fill(value);
    await this.searchButton.click();
  }

  async next() {
    await this.nextButton.click();
  }

  async previous() {
    await this.previousButton.click();
  }

  async openCharacter(name: string) {
    await this.page.getByRole('link', { name }).click();
  }

  async closeDetails() {
    await this.page
      .getByRole('link', {
        name: 'Close character details',
      })
      .click();
  }

  async expectPageInfo(page: number, totalPages: number) {
    await expect(this.pagination).toContainText(`Page ${page} of ${totalPages}`);
  }
}
