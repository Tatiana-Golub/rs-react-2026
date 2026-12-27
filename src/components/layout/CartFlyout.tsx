import { Link } from 'react-router';
import { useAppSelector } from '../../store/hooks';
import {
  selectCartItemsWithProducts,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from '../../store/selectors';
import { selectProductsError, selectProductsStatus } from '../../store/products/productsSelectors';
import { CartFlyoutItems } from './CartFlyoutItems';

interface CartFlyoutProps {
  onClose: () => void;
}

export function CartFlyout({ onClose }: CartFlyoutProps) {
  const items = useAppSelector(selectCartItemsWithProducts);
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const productsStatus = useAppSelector(selectProductsStatus);
  const productsError = useAppSelector(selectProductsError);

  return (
    <div className="cart-flyout" id="cart-flyout">
      <div className="cart-flyout__header">
        <h2 className="cart-flyout__title">YOUR CART</h2>
        <span>
          {productsStatus === 'succeeded'
            ? `${totalQuantity} ${totalQuantity === 1 ? 'ITEM' : 'ITEMS'}`
            : ''}
        </span>
      </div>

      {(productsStatus === 'idle' || productsStatus === 'loading') && <p>Loading cart...</p>}

      {productsStatus === 'failed' && <p role="alert">{productsError}</p>}

      {productsStatus === 'succeeded' &&
        (items.length === 0 ? (
          <p className="cart-flyout__empty">Your cart is empty.</p>
        ) : (
          <>
            <CartFlyoutItems items={items} />
            <div className="cart-flyout__subtotal">
              <span>Subtotal</span>
              <span>€{totalPrice.toFixed(2)}</span>
            </div>
          </>
        ))}

      <Link className="cart-flyout__link" to="/cart" onClick={onClose}>
        VIEW CART
      </Link>
    </div>
  );
}
