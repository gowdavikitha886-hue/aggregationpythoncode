import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productsAPI } from '../../utils/api';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await productsAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], product: null, loading: false, error: null, page: 1, pages: 1, total: 0 },
  reducers: {
    setProduct: (state, action) => { state.product = action.payload; },
    clearProduct: (state) => { state.product = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload.products; s.page = a.payload.page; s.pages = a.payload.pages; s.total = a.payload.total; })
      .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { setProduct, clearProduct } = productSlice.actions;
export default productSlice.reducer;
