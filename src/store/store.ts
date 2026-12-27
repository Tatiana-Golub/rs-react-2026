import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { Middleware } from 'redux';
import productsReducer from './products/productsSlice';
import cartReducer from './cart/cartSlice';
import { saveCart } from './cart/cartStorage';

export const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

interface MakeStoreOptions {
  preloadedState?: RootState;
  persist?: boolean;
}

const cartPersistenceMiddleware: Middleware<unknown, RootState> = (store) => (next) => (action) => {
  const previousCartItems = store.getState().cart.items;

  const result = next(action);

  const currentCartItems = store.getState().cart.items;

  if (currentCartItems !== previousCartItems) {
    saveCart(currentCartItems);
  }

  return result;
};

export function makeStore({ preloadedState, persist = true }: MakeStoreOptions = {}) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => {
      const middleware = getDefaultMiddleware();

      return persist ? middleware.concat(cartPersistenceMiddleware) : middleware;
    },
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
