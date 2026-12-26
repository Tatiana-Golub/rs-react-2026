import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { Middleware } from 'redux';
import productsReducer from './products/productsSlice';
import cartReducer from './cart/cartSlice';
import { saveCart } from './cart/cartStorage';

const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const cartPersistenceMiddleware: Middleware<unknown, RootState> = (store) => (next) => (action) => {
  const previousCartItems = store.getState().cart.items;

  const result = next(action);

  const currentCartItems = store.getState().cart.items;

  if (currentCartItems !== previousCartItems) {
    saveCart(currentCartItems);
  }

  return result;
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(cartPersistenceMiddleware),
});

export type AppDispatch = typeof store.dispatch;
