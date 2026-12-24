import { Link } from 'react-router';
import './CartPage.css';

export function CartPage() {
  return (
    <section className="cart">
      <div className="cart__intro">
        <p className="cart__eyebrow">ALMOST THERE!</p>
        <h1 className="cart__title">YOUR CART</h1>
        <p className="cart__description">Your cart is currently empty.</p>
      </div>

      <div className="cart__empty">
        <p className="cart__empty-message">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>

        <Link className="cart-summary__continue" to="/catalog">
          Explore menu →
        </Link>
      </div>
    </section>
  );
}
