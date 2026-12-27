import { describe, expect, it } from 'vitest';
import type { Product } from '../types/Product';
import type { CartItem } from './cart/cartSlice';
import { makeStore } from './store';
import {
  selectCartItemsWithProducts,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from './selectors';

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
  {
    id: 2,
    title: 'Kimchi Fries',
    description: 'Crispy fries with kimchi.',
    price: 8.5,
    category: 'rice-bowls',
    image: '/images/products/kimchi-fries.jpg',
    isBestseller: false,
    isSpicy: true,
  },
];

const mockCart: CartItem[] = [
  { productId: 1, quantity: 2 },
  { productId: 2, quantity: 1 },
];

function createStore(cartItems: CartItem[] = mockCart) {
  return makeStore({
    preloadedState: {
      products: {
        items: mockProducts,
        status: 'succeeded',
        error: null,
      },
      cart: {
        items: cartItems,
      },
    },
    persist: false,
  });
}

describe('cart selectors', () => {
  describe('selectCartItemsWithProducts', () => {
    it('returns cart items with their corresponding products', () => {
      const state = createStore().getState();

      expect(selectCartItemsWithProducts(state)).toEqual([
        {
          productId: 1,
          quantity: 2,
          product: mockProducts[0],
        },
        {
          productId: 2,
          quantity: 1,
          product: mockProducts[1],
        },
      ]);
    });

    it('excludes cart items whose products are not in the catalog', () => {
      const state = createStore([
        { productId: 1, quantity: 2 },
        { productId: 999, quantity: 3 },
      ]).getState();

      expect(selectCartItemsWithProducts(state)).toEqual([
        {
          productId: 1,
          quantity: 2,
          product: mockProducts[0],
        },
      ]);
    });

    it('returns an empty array when the cart is empty', () => {
      const state = createStore([]).getState();

      expect(selectCartItemsWithProducts(state)).toEqual([]);
    });
  });

  describe('selectCartTotalQuantity', () => {
    it('returns the total quantity of all cart items', () => {
      const state = createStore().getState();

      expect(selectCartTotalQuantity(state)).toBe(3);
    });

    it('returns zero when the cart is empty', () => {
      const state = createStore([]).getState();

      expect(selectCartTotalQuantity(state)).toBe(0);
    });

    it('does not count items whose products are unavailable', () => {
      const state = createStore([
        { productId: 1, quantity: 2 },
        { productId: 999, quantity: 5 },
      ]).getState();

      expect(selectCartTotalQuantity(state)).toBe(2);
    });
  });

  describe('selectCartTotalPrice', () => {
    it('returns the total price of all cart items', () => {
      const state = createStore().getState();

      expect(selectCartTotalPrice(state)).toBeCloseTo(36.3);
    });

    it('returns zero when the cart is empty', () => {
      const state = createStore([]).getState();

      expect(selectCartTotalPrice(state)).toBe(0);
    });

    it('does not include unavailable products in the total', () => {
      const state = createStore([
        { productId: 1, quantity: 2 },
        { productId: 999, quantity: 5 },
      ]).getState();

      expect(selectCartTotalPrice(state)).toBeCloseTo(27.8);
    });
  });
});
