import { beforeEach, describe, expect, it } from 'vitest';
import type { CartItem } from './cartSlice';
import { loadCart, saveCart } from './cartStorage';

const CART_STORAGE_KEY = 'kimchi-cart';

const mockCart: CartItem[] = [
  { productId: 1, quantity: 2 },
  { productId: 3, quantity: 1 },
];

describe('cartStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('loadCart', () => {
    it('returns an empty array when localStorage is empty', () => {
      expect(loadCart()).toEqual([]);
    });

    it('loads saved cart items from localStorage', () => {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(mockCart));

      expect(loadCart()).toEqual(mockCart);
    });

    it('returns an empty array when saved data is invalid JSON', () => {
      localStorage.setItem(CART_STORAGE_KEY, '{invalid json');

      expect(loadCart()).toEqual([]);
    });

    it('returns an empty array when saved data is not an array', () => {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ productId: 1, quantity: 2 }));

      expect(loadCart()).toEqual([]);
    });

    it('filters out items with invalid properties', () => {
      const invalidCart = [
        { productId: 1, quantity: 2 },
        { productId: 0, quantity: 1 },
        { productId: -1, quantity: 1 },
        { productId: 2.5, quantity: 1 },
        { productId: 3, quantity: 0 },
        { productId: 4, quantity: -1 },
        { productId: 5, quantity: 1.5 },
        { productId: '6', quantity: 1 },
        { productId: 7, quantity: '2' },
        null,
        'invalid',
      ];

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(invalidCart));

      expect(loadCart()).toEqual([{ productId: 1, quantity: 2 }]);
    });
  });

  describe('saveCart', () => {
    it('saves cart items to localStorage', () => {
      saveCart(mockCart);

      expect(localStorage.getItem(CART_STORAGE_KEY)).toBe(JSON.stringify(mockCart));
    });

    it('saves an empty cart', () => {
      saveCart([]);

      expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('[]');
    });
  });
});
