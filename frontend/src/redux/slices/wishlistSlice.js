import { createSlice } from '@reduxjs/toolkit';

const wishlistFromStorage = JSON.parse(localStorage.getItem('stylecart-wishlist') || '[]');

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: wishlistFromStorage },
  reducers: {
    toggleWishlist: (state, action) => {
      const id = action.payload._id || action.payload;
      const index = state.items.findIndex(item => (item._id || item) === id);
      if (index > -1) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem('stylecart-wishlist', JSON.stringify(state.items));
    },
    setWishlist: (state, action) => { state.items = action.payload; localStorage.setItem('stylecart-wishlist', JSON.stringify(state.items)); },
  },
});

export const { toggleWishlist, setWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
