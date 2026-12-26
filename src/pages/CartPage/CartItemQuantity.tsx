import { useAppDispatch } from '../../store/hooks';
import { changeQuantity } from '../../store/cart/cartSlice';

interface CartItemQuantityProps {
  productId: number;
  productTitle: string;
  quantity: number;
}

export function CartItemQuantity({ productId, productTitle, quantity }: CartItemQuantityProps) {
  const dispatch = useAppDispatch();

  return (
    <div className="cart-item__quantity">
      <button
        type="button"
        aria-label={`Decrease ${productTitle} quantity`}
        onClick={() => dispatch(changeQuantity({ productId, quantity: quantity - 1 }))}
      >
        −
      </button>

      <span>{quantity}</span>

      <button
        type="button"
        aria-label={`Increase ${productTitle} quantity`}
        onClick={() => dispatch(changeQuantity({ productId, quantity: quantity + 1 }))}
      >
        +
      </button>
    </div>
  );
}
