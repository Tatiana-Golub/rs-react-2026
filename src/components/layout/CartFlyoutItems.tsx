import type { CartItemWithProduct } from '../../store/selectors';

interface CartFlyoutItemsProps {
  items: CartItemWithProduct[];
}

export function CartFlyoutItems({ items }: CartFlyoutItemsProps) {
  return (
    <ul className="cart-flyout__items">
      {items.map((item) => (
        <li className="cart-flyout__item" key={item.productId}>
          <img className="cart-flyout__image" src={item.product.image} alt={item.product.title} />

          <div className="cart-flyout__details">
            <h3>{item.product.title}</h3>
            <span>Qty: {item.quantity}</span>
          </div>

          <span className="cart-flyout__price">
            €{(item.product.price * item.quantity).toFixed(2)}
          </span>
        </li>
      ))}
    </ul>
  );
}
