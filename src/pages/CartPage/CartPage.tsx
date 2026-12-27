import { useAppSelector } from '../../store/hooks';
import { selectProductsStatus, selectProductsError } from '../../store/products/productsSelectors';
import { selectCartItemsWithProducts, selectCartTotalPrice } from '../../store/selectors';
import { CartEmpty } from './CartEmpty';
import { CartItems } from './CartItems';
import { CartSummary } from './CartSummary';
import './CartPage.css';

export function CartPage() {
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const cartItems = useAppSelector(selectCartItemsWithProducts);
  const total = useAppSelector(selectCartTotalPrice);

  if (status === 'idle' || status === 'loading') {
    return <p>Loading cart...</p>;
  }

  if (status === 'failed') {
    return <p role="alert">{error}</p>;
  }

  return (
    <section className="cart">
      <div className="cart__intro">
        <p className="cart__eyebrow">ALMOST THERE!</p>
        <h1 className="cart__title">YOUR CART</h1>
        <p className="cart__description">
          {cartItems.length === 0
            ? 'Your cart is currently empty.'
            : 'Your delicious choices are waiting.'}
        </p>
      </div>

      {cartItems.length === 0 ? (
        <CartEmpty />
      ) : (
        <div className="cart__content">
          <CartItems items={cartItems} />
          <CartSummary subtotal={total} />
        </div>
      )}
    </section>
  );
}
