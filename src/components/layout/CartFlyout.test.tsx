import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Product } from '../../types/Product';
import { makeStore } from '../../store/store';
import { renderWithProviders } from '../../test/testUtils';
import { CartFlyout } from './CartFlyout';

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
    title: 'Korean Fried Chicken',
    description: 'Crispy Korean-style chicken.',
    price: 12.5,
    category: 'street-food',
    image: '/images/products/korean-fried-chicken.jpg',
    isBestseller: false,
    isSpicy: true,
  },
];

function createStore(
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  cartItems: { productId: number; quantity: number }[] = [],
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

describe('CartFlyout', () => {
  it('renders the heading and cart link', () => {
    const store = createStore('succeeded');
    const onClose = vi.fn();

    renderWithProviders(<CartFlyout onClose={onClose} />, { store });

    expect(screen.getByRole('heading', { name: 'YOUR CART' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'VIEW CART' })).toHaveAttribute('href', '/cart');
  });

  it.each(['idle', 'loading'] as const)(
    'renders loading message when products status is %s',
    (status) => {
      const store = createStore(status);

      renderWithProviders(<CartFlyout onClose={vi.fn()} />, { store });

      expect(screen.getByText('Loading cart...')).toBeInTheDocument();
    },
  );

  it('renders an error when products loading fails', () => {
    const error = 'Failed to load products';
    const store = createStore('failed', [], error);

    renderWithProviders(<CartFlyout onClose={vi.fn()} />, { store });

    expect(screen.getByRole('alert')).toHaveTextContent(error);
  });

  it('renders empty cart message when there are no items', () => {
    const store = createStore('succeeded');

    renderWithProviders(<CartFlyout onClose={vi.fn()} />, { store });

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByText('0 ITEMS')).toBeInTheDocument();
  });

  it('renders cart items, quantity and subtotal', () => {
    const store = createStore('succeeded', [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);

    renderWithProviders(<CartFlyout onClose={vi.fn()} />, { store });

    expect(screen.getByText('3 ITEMS')).toBeInTheDocument();
    expect(screen.getByText('Classic Bibimbap')).toBeInTheDocument();
    expect(screen.getByText('Korean Fried Chicken')).toBeInTheDocument();
    expect(screen.getByText('Subtotal')).toBeInTheDocument();
    expect(screen.getAllByText('€40.30')).toHaveLength(1);
  });

  it('renders ITEM instead of ITEMS for a single cart item', () => {
    const store = createStore('succeeded', [{ productId: 1, quantity: 1 }]);

    renderWithProviders(<CartFlyout onClose={vi.fn()} />, { store });

    expect(screen.getByText('1 ITEM')).toBeInTheDocument();
  });

  it('calls onClose when the cart link is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const store = createStore('succeeded');

    renderWithProviders(<CartFlyout onClose={onClose} />, { store });

    await user.click(screen.getByRole('link', { name: 'VIEW CART' }));

    expect(onClose).toHaveBeenCalledOnce();
  });
});
