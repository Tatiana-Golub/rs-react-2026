import { useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import {
  selectProducts,
  selectProductsStatus,
  selectProductsError,
} from '../../store/products/productsSelectors';
import type { ProductCategory } from '../../types/Product';
import { CatalogProducts } from './CatalogProducts';
import './CatalogPage.css';

type CategoryFilter = ProductCategory | 'all';

const categories: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'rice-bowls', label: 'RICE & BOWLS' },
  { id: 'street-food', label: 'STREET FOOD' },
  { id: 'noodles', label: 'NOODLES' },
  { id: 'sides-drinks', label: 'SIDES & DRINKS' },
];

export function CatalogPage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');

  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((product) => product.category === selectedCategory);

  return (
    <section className="catalog">
      <div className="catalog__intro">
        <p className="catalog__eyebrow">A LITTLE TASTE OF KOREA</p>
        <h1 className="catalog__title">OUR MENU</h1>
        <p className="catalog__description">
          Discover your Korean food favourites.
          <br />
          From comforting classics to exciting street food.
        </p>
      </div>

      <nav className="catalog__categories" aria-label="Product categories">
        {categories.map((category) => (
          <button
            className="catalog__category"
            type="button"
            key={category.id}
            aria-pressed={selectedCategory === category.id}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.label}
          </button>
        ))}
      </nav>

      <div className="catalog__products">
        <CatalogProducts status={status} error={error} products={filteredProducts} />
      </div>
    </section>
  );
}
