import type { CartItemWithProduct } from '../../store/selectors';
import { CartItemRow } from './CartItemRow';

interface CartItemsProps {
  items: CartItemWithProduct[];
}

export function CartItems({ items }: CartItemsProps) {
  return (
    <div className="cart__items">
      {items.map((item) => (
        <CartItemRow key={item.productId} item={item} />
      ))}
    </div>
  );
}
