import { createSelector } from '@reduxjs/toolkit';
import type { Product } from '../types/Product';
import { selectCartItems } from './cart/cartSelectors';
import { selectProducts } from './products/productsSelectors';

export interface CartItemWithProduct {
  productId: number;
  quantity: number;
  product: Product;
}

export const selectCartItemsWithProducts = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products): CartItemWithProduct[] => {
    const productsById = new Map(products.map((product) => [product.id, product]));

    return cartItems.flatMap((item) => {
      const product = productsById.get(item.productId);

      if (!product) {
        return [];
      }

      return [
        {
          ...item,
          product,
        },
      ];
    });
  },
);

export const selectCartTotalQuantity = createSelector([selectCartItemsWithProducts], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

export const selectCartTotalPrice = createSelector([selectCartItemsWithProducts], (items) =>
  items.reduce((total, item) => total + item.product.price * item.quantity, 0),
);
