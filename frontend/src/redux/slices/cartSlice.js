import { createSlice } from '@reduxjs/toolkit';

const cartFromStorage = JSON.parse(localStorage.getItem('stylecart-cart') || '[]');

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: cartFromStorage, coupon: null, discount: 0 },
  reducers: {
    addToCart: (state, action) => {
      const { _id, size, color, quantity = 1 } = action.payload;
      const existing = state.items.find(item => item._id === _id && item.selectedSize === size && item.selectedColor === color);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ ...action.payload, selectedSize: size, selectedColor: color, quantity });
      }
      localStorage.setItem('stylecart-cart', JSON.stringify(state.items));
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => !(item._id === action.payload._id && item.selectedSize === action.payload.selectedSize && item.selectedColor === action.payload.selectedColor));
      localStorage.setItem('stylecart-cart', JSON.stringify(state.items));
    },
    updateQuantity: (state, action) => {
      const { _id, size, color, quantity } = action.payload;
      const item = state.items.find(i => i._id === _id && i.selectedSize === size && i.selectedColor === color);
      if (item) { item.quantity = quantity; }
      localStorage.setItem('stylecart-cart', JSON.stringify(state.items));
    },
    clearCart: (state) => { state.items = []; state.coupon = null; state.discount = 0; localStorage.removeItem('stylecart-cart'); },
    applyCoupon: (state, action) => { state.coupon = action.payload.code; state.discount = action.payload.discount; },
    removeCoupon: (state) => { state.coupon = null; state.discount = 0; },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon, removeCoupon } = cartSlice.actions;
export const selectCartTotal = (state) => state.cart.items.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0);
export const selectCartCount = (state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export default cartSlice.reducer;
