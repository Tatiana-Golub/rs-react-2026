import { Link } from 'react-router';

export function CartEmpty() {
  return (
    <div className="cart__empty">
      <p className="cart__empty-message">
        Looks like you haven&apos;t added anything to your cart yet.
      </p>

      <Link className="cart-summary__continue" to="/catalog">
        Explore menu →
      </Link>
    </div>
  );
}
