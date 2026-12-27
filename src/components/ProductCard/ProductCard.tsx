import type { Product } from '../../types/Product';
import { useAppDispatch } from '../../store/hooks';
import { addItem } from '../../store/cart/cartSlice';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article className="product-card">
      <div className="product-card__image-wrapper">
        <img className="product-card__image" src={product.image} alt={product.title} />

        {product.isBestseller && <span className="product-card__badge">BESTSELLER</span>}

        {product.isSpicy && (
          <span className="product-card__spicy" aria-label="Spicy">
            🌶️
          </span>
        )}
      </div>

      <div className="product-card__content">
        <h2 className="product-card__title">{product.title}</h2>

        <p className="product-card__description">{product.description}</p>

        <div className="product-card__footer">
          <span className="product-card__price">€{product.price.toFixed(2)}</span>

          <button
            className="product-card__button"
            type="button"
            aria-label={`Add ${product.title} to cart`}
            onClick={() => dispatch(addItem(product.id))}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
