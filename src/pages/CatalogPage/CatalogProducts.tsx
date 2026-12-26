import type { Product } from '../../types/Product';
import { ProductCard } from '../../components/ProductCard/ProductCard';

interface CatalogProductsProps {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  products: Product[];
}

export function CatalogProducts({ status, error, products }: CatalogProductsProps) {
  if (status === 'idle' || status === 'loading') {
    return <p>Loading menu...</p>;
  }

  if (status === 'failed') {
    return <p role="alert">{error}</p>;
  }

  if (products.length === 0) {
    return <p>No products found in this category.</p>;
  }

  return (
    <>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </>
  );
}
