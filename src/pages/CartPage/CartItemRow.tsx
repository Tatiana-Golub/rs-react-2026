import type { CartItemWithProduct } from '../../store/selectors';
import { CartItemQuantity } from './CartItemQuantity';
import { CartItemRemove } from './CartItemRemove';

interface CartItemRowProps {
  item: CartItemWithProduct;
}

export function CartItemRow({ item }: CartItemRowProps) {
  return (
    <article className="cart-item">
      <img className="cart-item__image" src={item.product.image} alt={item.product.title} />

      <div className="cart-item__details">
        <h2 className="cart-item__title">{item.product.title}</h2>

        <p className="cart-item__description">{item.product.description}</p>

        <span className="cart-item__price">€{item.product.price.toFixed(2)}</span>
      </div>

      <CartItemQuantity
        productId={item.productId}
        productTitle={item.product.title}
        quantity={item.quantity}
      />

      <span className="cart-item__subtotal">
        €{(item.product.price * item.quantity).toFixed(2)}
      </span>

      <CartItemRemove productId={item.productId} productTitle={item.product.title} />
    </article>
  );
}
