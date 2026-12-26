import type { Product, ProductCategory } from '../../types/Product';

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'rice-bowls',
  'street-food',
  'noodles',
  'sides-drinks',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isProductCategory(value: unknown): value is ProductCategory {
  return typeof value === 'string' && PRODUCT_CATEGORIES.includes(value as ProductCategory);
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.description === 'string' &&
    value.description.trim().length > 0 &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    isProductCategory(value.category) &&
    typeof value.image === 'string' &&
    value.image.trim().length > 0 &&
    typeof value.isBestseller === 'boolean' &&
    typeof value.isSpicy === 'boolean'
  );
}

export function isProductArray(value: unknown): value is Product[] {
  if (!Array.isArray(value) || !value.every((product) => isProduct(product))) {
    return false;
  }

  const ids = value.map((product) => product.id);

  return new Set(ids).size === ids.length;
}
