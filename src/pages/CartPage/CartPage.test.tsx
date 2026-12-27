import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import type { Product } from '../../types/Product';
import type { CartItem } from '../../store/cart/cartSlice';
import { makeStore } from '../../store/store';
import { renderWithProviders } from '../../test/testUtils';
import { CartPage } from './CartPage';
import userEvent from '@testing-library/user-event';
import { within } from '@testing-library/react';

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

const mockCart: CartItem[] = [{ productId: 1, quantity: 2 }];

function createStore(
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  cartItems: CartItem[] = [],
  error: string | null = null,
) {
  return makeStore({
    preloadedState: {
      products: {
        items: mockProducts,
        status,
        error,
      },
      cart: {
        items: cartItems,
      },
    },
    persist: false,
  });
}

describe('CartPage', () => {
  it.each(['idle', 'loading'] as const)(
    'shows loading message when products status is %s',
    (status) => {
      const store = createStore(status);

      renderWithProviders(<CartPage />, { store });

      expect(screen.getByText('Loading cart...')).toBeInTheDocument();
    },
  );

  it('shows an error when products loading fails', () => {
    const error = 'Failed to load products';
    const store = createStore('failed', [], error);

    renderWithProviders(<CartPage />, { store });

    expect(screen.getByRole('alert')).toHaveTextContent(error);
  });

  it('shows empty cart message when there are no items', () => {
    const store = createStore('succeeded');

    renderWithProviders(<CartPage />, { store });

    expect(screen.getByRole('heading', { name: 'YOUR CART' })).toBeInTheDocument();
    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
  });

  it('renders cart items and total when cart contains products', () => {
    const store = createStore('succeeded', mockCart);

    renderWithProviders(<CartPage />, { store });

    expect(screen.getByRole('heading', { name: 'YOUR CART' })).toBeInTheDocument();
    expect(screen.getByText('Your delicious choices are waiting.')).toBeInTheDocument();
    expect(screen.getByText('Classic Bibimbap')).toBeInTheDocument();
    expect(screen.getAllByText('€27.80')).toHaveLength(3);
  });

  it('increases item quantity and updates the subtotal', async () => {
    const user = userEvent.setup();
    const store = createStore('succeeded', [{ productId: 1, quantity: 2 }]);

    renderWithProviders(<CartPage />, { store });

    const item = screen.getByRole('article');

    await user.click(
      within(item).getByRole('button', {
        name: 'Increase Classic Bibimbap quantity',
      }),
    );

    expect(within(item).getByText('3')).toBeInTheDocument();
    expect(within(item).getByText('€41.70')).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it('decreases item quantity and updates the subtotal', async () => {
    const user = userEvent.setup();
    const store = createStore('succeeded', [{ productId: 1, quantity: 2 }]);

    renderWithProviders(<CartPage />, { store });

    const item = screen.getByRole('article');

    await user.click(
      within(item).getByRole('button', {
        name: 'Decrease Classic Bibimbap quantity',
      }),
    );

    expect(within(item).getByText('1')).toBeInTheDocument();
    expect(
      within(item).getByText('€13.90', { selector: '.cart-item__subtotal' }),
    ).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('removes an item from the cart', async () => {
    const user = userEvent.setup();
    const store = createStore('succeeded', [{ productId: 1, quantity: 2 }]);

    renderWithProviders(<CartPage />, { store });

    const item = screen.getByRole('article');

    await user.click(
      within(item).getByRole('button', {
        name: 'Remove Classic Bibimbap from cart',
      }),
    );

    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByText('Your cart is currently empty.')).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([]);
  });
});
