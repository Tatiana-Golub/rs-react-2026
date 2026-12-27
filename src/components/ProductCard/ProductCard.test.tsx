import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Product } from '../../types/Product';
import { makeStore } from '../../store/store';
import { selectCartItems } from '../../store/cart/cartSelectors';
import { renderWithProviders } from '../../test/testUtils';
import { ProductCard } from './ProductCard';

const mockProduct: Product = {
  id: 1,
  title: 'Classic Bibimbap',
  description: 'Rice, vegetables and beef.',
  price: 13.9,
  category: 'rice-bowls',
  image: '/images/products/classic-bibimbap.jpg',
  isBestseller: true,
  isSpicy: true,
};

function createStore() {
  return makeStore({ persist: false });
}

describe('ProductCard', () => {
  it('renders product information', () => {
    const store = createStore();

    renderWithProviders(<ProductCard product={mockProduct} />, { store });

    expect(screen.getByRole('heading', { name: 'Classic Bibimbap' })).toBeInTheDocument();
    expect(screen.getByText('Rice, vegetables and beef.')).toBeInTheDocument();
    expect(screen.getByText('€13.90')).toBeInTheDocument();

    expect(screen.getByRole('img', { name: 'Classic Bibimbap' })).toHaveAttribute(
      'src',
      '/images/products/classic-bibimbap.jpg',
    );
  });

  it('shows bestseller and spicy badges when applicable', () => {
    const store = createStore();

    renderWithProviders(<ProductCard product={mockProduct} />, { store });

    expect(screen.getByText('BESTSELLER')).toBeInTheDocument();
    expect(screen.getByLabelText('Spicy')).toBeInTheDocument();
  });

  it('does not show optional badges when product is not bestseller or spicy', () => {
    const store = createStore();

    renderWithProviders(
      <ProductCard
        product={{
          ...mockProduct,
          isBestseller: false,
          isSpicy: false,
        }}
      />,
      { store },
    );

    expect(screen.queryByText('BESTSELLER')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Spicy')).not.toBeInTheDocument();
  });

  it('adds the product to the cart when the button is clicked', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<ProductCard product={mockProduct} />, { store });

    await user.click(screen.getByRole('button', { name: 'Add Classic Bibimbap to cart' }));

    expect(selectCartItems(store.getState())).toEqual([{ productId: 1, quantity: 1 }]);
  });
});
