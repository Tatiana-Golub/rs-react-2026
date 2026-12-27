import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { loadCart } from './cartStorage';
import { fetchProducts } from '../products/productsSlice';

export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: loadCart(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<number>) => {
      const existingItem = state.items.find((item) => item.productId === action.payload);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          productId: action.payload,
          quantity: 1,
        });
      }
    },

    removeItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },

    changeQuantity: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
      const { productId, quantity } = action.payload;

      if (quantity < 1) {
        state.items = state.items.filter((item) => item.productId !== productId);
        return;
      }

      const cartItem = state.items.find((item) => item.productId === productId);

      if (cartItem) {
        cartItem.quantity = quantity;
      }
    },
  },

  extraReducers: (builder) => {
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      const availableProductIds = new Set(action.payload.map((product) => product.id));

      state.items = state.items.filter((item) => availableProductIds.has(item.productId));
    });
  },
});

export const { addItem, removeItem, changeQuantity } = cartSlice.actions;

export default cartSlice.reducer;
