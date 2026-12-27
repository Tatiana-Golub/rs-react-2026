import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Product } from '../../types/Product';
import type { RootState } from '../store';
import { isProductArray } from './productValidation';

type ProductsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface ProductsState {
  items: Product[];
  status: ProductsStatus;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  {
    rejectValue: string;
    state: RootState;
  }
>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    const response = await fetch('/products.json');

    if (!response.ok) {
      return rejectWithValue(`Failed to load products: ${response.status}`);
    }

    const data: unknown = await response.json();

    if (!isProductArray(data)) {
      return rejectWithValue('Invalid products data');
    }

    return data;
  },
  {
    condition: (_, { getState }) => {
      const status = getState().products.status;

      return status === 'idle' || status === 'failed';
    },
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Failed to load products';
      });
  },
});

export default productsSlice.reducer;
