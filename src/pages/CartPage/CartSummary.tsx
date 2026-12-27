import { Link } from 'react-router';

interface CartSummaryProps {
  subtotal: number;
}

export function CartSummary({ subtotal }: CartSummaryProps) {
  return (
    <aside className="cart-summary" aria-labelledby="order-summary-title">
      <h2 id="order-summary-title" className="cart-summary__title">
        ORDER SUMMARY
      </h2>

      <div className="cart-summary__row">
        <span>Subtotal</span>
        <span>€{subtotal.toFixed(2)}</span>
      </div>

      <div className="cart-summary__row">
        <span>Delivery</span>
        <span>Free</span>
      </div>

      <div className="cart-summary__total">
        <span>Total</span>
        <span>€{subtotal.toFixed(2)}</span>
      </div>

      <button className="cart-summary__checkout" type="button" disabled>
        CHECKOUT
      </button>

      <Link className="cart-summary__continue" to="/catalog">
        ← Continue shopping
      </Link>
    </aside>
  );
}
