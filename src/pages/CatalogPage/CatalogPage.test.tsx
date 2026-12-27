import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Product } from '../../types/Product';
import { makeStore } from '../../store/store';
import { renderWithProviders } from '../../test/testUtils';
import { CatalogPage } from './CatalogPage';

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
  {
    id: 3,
    title: 'Spicy Noodles',
    description: 'Noodles with spicy sauce.',
    price: 10.5,
    category: 'noodles',
    image: '/images/products/spicy-noodles.jpg',
    isBestseller: false,
    isSpicy: true,
  },
  {
    id: 4,
    title: 'Kimchi',
    description: 'Traditional fermented cabbage.',
    price: 5.9,
    category: 'sides-drinks',
    image: '/images/products/kimchi.jpg',
    isBestseller: false,
    isSpicy: true,
  },
];

function createStore() {
  return makeStore({
    preloadedState: {
      products: {
        items: mockProducts,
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

describe('CatalogPage', () => {
  it('renders the catalog heading and description', () => {
    const store = createStore();

    renderWithProviders(<CatalogPage />, { store });

    expect(screen.getByRole('heading', { name: 'OUR MENU' })).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) => element?.classList.contains('catalog__description') ?? false,
      ),
    ).toHaveTextContent(
      'Discover your Korean food favourites.From comforting classics to exciting street food.',
    );
  });

  it('renders all products by default', () => {
    const store = createStore();

    renderWithProviders(<CatalogPage />, { store });

    for (const product of mockProducts) {
      expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    }

    expect(screen.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('filters products by selected category', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<CatalogPage />, { store });

    await user.click(screen.getByRole('button', { name: 'RICE & BOWLS' }));

    expect(screen.getByRole('heading', { name: 'Classic Bibimbap' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Korean Fried Chicken' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'RICE & BOWLS' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('restores all products when ALL category is selected', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<CatalogPage />, { store });

    await user.click(screen.getByRole('button', { name: 'NOODLES' }));

    expect(screen.queryByRole('heading', { name: 'Classic Bibimbap' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ALL' }));

    for (const product of mockProducts) {
      expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    }
  });

  it('filters products when another category is selected', async () => {
    const user = userEvent.setup();
    const store = createStore();

    renderWithProviders(<CatalogPage />, { store });

    await user.click(screen.getByRole('button', { name: 'SIDES & DRINKS' }));

    expect(screen.getByRole('heading', { name: 'Kimchi' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Classic Bibimbap' })).not.toBeInTheDocument();
  });
});
