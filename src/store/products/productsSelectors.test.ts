import { describe, expect, it } from 'vitest';
import type { Product } from '../../types/Product';
import { makeStore } from '../store';
import { selectProducts, selectProductsError, selectProductsStatus } from './productsSelectors';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Classic Bibimbap',
    description: 'Rice, vegetables and beef.',
    price: 13.9,
    category: 'rice-bowls',
    image: '/images/products/classic-bibimbap.jpg',
    isBestseller: true,
    isSpicy: false,
  },
];

function createStore(
  products: Product[] = mockProducts,
  status: 'idle' | 'loading' | 'succeeded' | 'failed' = 'succeeded',
  error: string | null = null,
) {
  return makeStore({
    preloadedState: {
      products: {
        items: products,
        status,
        error,
      },
      cart: {
        items: [],
      },
    },
    persist: false,
  });
}

describe('products selectors', () => {
  it('selects products from the state', () => {
    const state = createStore().getState();

    expect(selectProducts(state)).toEqual(mockProducts);
  });

  it('selects products loading status', () => {
    const state = createStore([], 'loading').getState();

    expect(selectProductsStatus(state)).toBe('loading');
  });

  it('selects products error', () => {
    const error = 'Failed to load products';
    const state = createStore([], 'failed', error).getState();

    expect(selectProductsError(state)).toBe(error);
  });
});
