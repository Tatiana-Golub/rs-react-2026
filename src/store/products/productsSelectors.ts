import type { RootState } from '../store';

const selectProductsState = (state: RootState) => state.products;

export const selectProducts = (state: RootState) => selectProductsState(state).items;

export const selectProductsStatus = (state: RootState) => selectProductsState(state).status;

export const selectProductsError = (state: RootState) => selectProductsState(state).error;
