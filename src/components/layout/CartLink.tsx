import { useCallback, useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { selectProductsStatus } from '../../store/products/productsSelectors';
import { selectCartTotalQuantity } from '../../store/selectors';
import { CartFlyout } from './CartFlyout';
import { useCartFlyout } from './useCartFlyout';

export function CartLink() {
  const [isOpen, setIsOpen] = useState(false);

  const closeFlyout = useCallback(() => {
    setIsOpen(false);
  }, []);

  const cartRef = useCartFlyout(isOpen, closeFlyout);

  const cartItemCount = useAppSelector(selectCartTotalQuantity);
  const productsStatus = useAppSelector(selectProductsStatus);
  const isProductsLoaded = productsStatus === 'succeeded';

  const ariaLabel =
    cartItemCount === 1 ? 'Shopping cart, 1 item' : `Shopping cart, ${cartItemCount} items`;

  return (
    <div className="header__cart" ref={cartRef}>
      <button
        className="header__cart-link"
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-controls="cart-flyout"
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.5h8.8a2 2 0 0 0 2-1.5L22 7H6" />
          <circle cx="10" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
        </svg>

        {isProductsLoaded && cartItemCount > 0 && (
          <span className="header__cart-count">{cartItemCount}</span>
        )}
      </button>

      {isOpen && <CartFlyout onClose={closeFlyout} />}
    </div>
  );
}
