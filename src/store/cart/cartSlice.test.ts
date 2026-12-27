import { describe, expect, it } from 'vitest';
import { makeStore } from '../store';
import { addItem, changeQuantity, removeItem } from './cartSlice';
import { fetchProducts } from '../products/productsSlice';
import type { Product } from '../../types/Product';
import type { CartItem } from './cartSlice';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Classic Bibimbap',
    description: 'Rice, vegetables and gochujang.',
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
    price: 7.5,
    category: 'sides-drinks',
    image: '/images/products/kimchi-fries.jpg',
    isBestseller: false,
    isSpicy: true,
  },
];

function createStore(cartItems: CartItem[] = []) {
  return makeStore({
    preloadedState: {
      products: {
        items: [],
        status: 'idle',
        error: null,
      },
      cart: {
        items: cartItems,
      },
    },
    persist: false,
  });
}

describe('cartSlice', () => {
  it('adds a new item to the cart', () => {
    const store = createStore();

    store.dispatch(addItem(1));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increases quantity when the item already exists', () => {
    const store = createStore([{ productId: 1, quantity: 1 }]);

    store.dispatch(addItem(1));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('adds another item without changing existing items', () => {
    const store = createStore([{ productId: 1, quantity: 2 }]);

    store.dispatch(addItem(2));

    expect(store.getState().cart.items).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('removes an item from the cart', () => {
    const store = createStore([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);

    store.dispatch(removeItem(1));

    expect(store.getState().cart.items).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('changes item quantity', () => {
    const store = createStore([{ productId: 1, quantity: 1 }]);

    store.dispatch(changeQuantity({ productId: 1, quantity: 3 }));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it('removes an item when its quantity becomes zero', () => {
    const store = createStore([{ productId: 1, quantity: 2 }]);

    store.dispatch(changeQuantity({ productId: 1, quantity: 0 }));

    expect(store.getState().cart.items).toEqual([]);
  });

  it('does not change quantity for an item that is not in the cart', () => {
    const store = createStore([{ productId: 1, quantity: 2 }]);

    store.dispatch(changeQuantity({ productId: 2, quantity: 5 }));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('removes items that are not available in the loaded products', () => {
    const store = createStore([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
      { productId: 3, quantity: 4 },
    ]);

    store.dispatch(fetchProducts.fulfilled(mockProducts, 'request-id'));

    expect(store.getState().cart.items).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('keeps the cart unchanged when all products are available', () => {
    const initialCart: CartItem[] = [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ];

    const store = createStore(initialCart);

    store.dispatch(fetchProducts.fulfilled(mockProducts, 'request-id'));

    expect(store.getState().cart.items).toEqual(initialCart);
  });

  it('empties the cart when none of its products are available', () => {
    const store = createStore([
      { productId: 3, quantity: 2 },
      { productId: 4, quantity: 1 },
    ]);

    store.dispatch(fetchProducts.fulfilled(mockProducts, 'request-id'));

    expect(store.getState().cart.items).toEqual([]);
  });
});
