import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CatalogProducts } from './CatalogProducts';
import type { Product } from '../../types/Product';
import { makeStore } from '../../store/store';
import { renderWithProviders } from '../../test/testUtils';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Classic Bibimbap',
    description: 'Rice, vegetables and marinated beef.',
    price: 13.9,
    category: 'rice-bowls',
    image: '/images/products/classic-bibimbap.jpg',
    isBestseller: true,
    isSpicy: false,
  },
  {
    id: 2,
    title: 'Korean Fried Chicken',
    description: 'Crispy chicken with Korean sauce.',
    price: 12.5,
    category: 'street-food',
    image: '/images/products/korean-fried-chicken.jpg',
    isBestseller: false,
    isSpicy: true,
  },
];

describe('CatalogProducts', () => {
  it.each(['idle', 'loading'] as const)('shows loading message when status is %s', (status) => {
    render(<CatalogProducts status={status} error={null} products={[]} />);

    expect(screen.getByText('Loading menu...')).toBeInTheDocument();
  });

  it('shows error message when loading fails', () => {
    render(<CatalogProducts status="failed" error="Failed to load products" products={[]} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
  });

  it('shows empty message when no products match the category', () => {
    render(<CatalogProducts status="succeeded" error={null} products={[]} />);

    expect(screen.getByText('No products found in this category.')).toBeInTheDocument();
  });

  it('renders product cards when products are available', () => {
    renderWithProviders(
      <CatalogProducts status="succeeded" error={null} products={mockProducts} />,
      {
        store: makeStore({ persist: false }),
      },
    );

    expect(screen.getByRole('heading', { name: 'Classic Bibimbap' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Korean Fried Chicken' })).toBeInTheDocument();

    expect(screen.queryByText('No products found in this category.')).not.toBeInTheDocument();
  });
});
