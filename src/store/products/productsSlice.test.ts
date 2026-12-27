import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/Product';
import { makeStore } from '../store';
import { fetchProducts } from './productsSlice';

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

function createStore(status: 'idle' | 'loading' | 'succeeded' | 'failed' = 'idle') {
  return makeStore({
    preloadedState: {
      products: {
        items: [],
        status,
        error: null,
      },
      cart: {
        items: [],
      },
    },
    persist: false,
  });
}

describe('fetchProducts', () => {
  it('fetches products successfully', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });
    vi.stubGlobal('fetch', fetchMock);

    const store = createStore();
    const result = await store.dispatch(fetchProducts());

    expect(fetchMock).toHaveBeenCalledWith('/products.json');
    expect(result).toMatchObject({
      type: fetchProducts.fulfilled.type,
      payload: mockProducts,
    });
    expect(store.getState().products).toEqual({
      items: mockProducts,
      status: 'succeeded',
      error: null,
    });
  });

  it('handles an unsuccessful HTTP response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    vi.stubGlobal('fetch', fetchMock);

    const store = createStore();
    const result = await store.dispatch(fetchProducts());

    expect(result).toMatchObject({
      type: fetchProducts.rejected.type,
      payload: 'Failed to load products: 500',
    });
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toBe('Failed to load products: 500');
  });

  it('rejects invalid products data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(null),
    });
    vi.stubGlobal('fetch', fetchMock);

    const store = createStore();
    const result = await store.dispatch(fetchProducts());

    expect(result).toMatchObject({
      type: fetchProducts.rejected.type,
      payload: 'Invalid products data',
    });
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toBe('Invalid products data');
  });

  it('handles a network error', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));
    vi.stubGlobal('fetch', fetchMock);

    const store = createStore();
    const result = await store.dispatch(fetchProducts());

    expect(result).toMatchObject({
      type: fetchProducts.rejected.type,
    });
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toBe('Network error');
  });

  it.each(['loading', 'succeeded'] as const)(
    'does not fetch products when status is %s',
    async (status) => {
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      const store = createStore(status);
      const result = await store.dispatch(fetchProducts());

      expect(result).toMatchObject({
        meta: {
          requestStatus: 'rejected',
          condition: true,
        },
      });
      expect(fetchMock).not.toHaveBeenCalled();
      expect(store.getState().products.status).toBe(status);
    },
  );
});
