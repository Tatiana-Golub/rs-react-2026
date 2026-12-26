import { useAppDispatch } from '../../store/hooks';
import { removeItem } from '../../store/cart/cartSlice';

interface CartItemRemoveProps {
  productId: number;
  productTitle: string;
}

export function CartItemRemove({ productId, productTitle }: CartItemRemoveProps) {
  const dispatch = useAppDispatch();

  return (
    <button
      className="cart-item__remove"
      type="button"
      aria-label={`Remove ${productTitle} from cart`}
      onClick={() => dispatch(removeItem(productId))}
    >
      <svg
        viewBox="0 0 24 24"
        width="23"
        height="23"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </svg>
    </button>
  );
}
