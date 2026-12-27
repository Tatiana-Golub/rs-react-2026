import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Product } from '../../types/Product';
import { addItem } from '../../store/cart/cartSlice';
import { makeStore } from '../../store/store';
import { renderWithProviders } from '../../test/testUtils';
import { CartLink } from './CartLink';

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

function createStore() {
  return makeStore({
    preloadedState: {
      products: {
        items: [mockProduct],
        status: 'succeeded',
        error: null,
      },
      cart: {
        items: [],
      },
    },
    persist: false,
  });
}

describe('CartLink', () => {
  it('opens the cart flyout when clicked', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<CartLink />, { store });

    const cartButton = screen.getByRole('button', {
      name: 'Shopping cart, 0 items',
    });

    expect(cartButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading', { name: 'YOUR CART' })).not.toBeInTheDocument();

    await user.click(cartButton);

    expect(cartButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { name: 'YOUR CART' })).toBeInTheDocument();
  });

  it('closes the cart flyout when the button is clicked again', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<CartLink />, { store });

    const cartButton = screen.getByRole('button', {
      name: 'Shopping cart, 0 items',
    });

    await user.click(cartButton);

    expect(screen.getByRole('heading', { name: 'YOUR CART' })).toBeInTheDocument();

    await user.click(cartButton);

    expect(cartButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading', { name: 'YOUR CART' })).not.toBeInTheDocument();
  });

  it('updates the cart item count when an item is added', () => {
    const store = createStore();

    renderWithProviders(<CartLink />, { store });

    expect(screen.getByRole('button', { name: 'Shopping cart, 0 items' })).toBeInTheDocument();

    act(() => {
      store.dispatch(addItem(1));
    });

    expect(screen.getByRole('button', { name: 'Shopping cart, 1 item' })).toBeInTheDocument();

    expect(screen.getByText('1')).toHaveClass('header__cart-count');
  });
});
