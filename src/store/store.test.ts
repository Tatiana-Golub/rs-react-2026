import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../types/Product';
import type { CartItem } from './cart/cartSlice';
import { addItem, removeItem } from './cart/cartSlice';
import { fetchProducts } from './products/productsSlice';
import { makeStore } from './store';

const CART_STORAGE_KEY = 'kimchi-cart';

const mockProduct: Product = {
  id: 1,
  title: 'Classic Bibimbap',
  description: 'Rice, vegetables and beef.',
  price: 13.9,
  category: 'rice-bowls',
  image: '/images/products/classic-bibimbap.jpg',
  isBestseller: true,
  isSpicy: false,
};

const initialCart: CartItem[] = [{ productId: 1, quantity: 2 }];

function createStore(cartItems: CartItem[] = []) {
  return makeStore({
    preloadedState: {
      products: {
        items: [mockProduct],
        status: 'succeeded',
        error: null,
      },
      cart: {
        items: cartItems,
      },
    },
  });
}

describe('cart persistence middleware', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves the cart when an item is added', () => {
    const store = createStore();

    store.dispatch(addItem(1));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ productId: 1, quantity: 1 }]),
    );
  });

  it('saves the cart when an item is removed', () => {
    const store = createStore(initialCart);

    store.dispatch(removeItem(1));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('[]');
  });

  it('does not save the cart when another slice changes', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const store = createStore(initialCart);

    store.dispatch(fetchProducts.pending('request-id'));

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('saves the cart when unavailable products are removed', () => {
    const cartWithUnavailableProduct: CartItem[] = [
      { productId: 1, quantity: 2 },
      { productId: 999, quantity: 3 },
    ];

    const store = createStore(cartWithUnavailableProduct);

    store.dispatch(fetchProducts.fulfilled([mockProduct], 'request-id'));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ productId: 1, quantity: 2 }]),
    );
  });
});
