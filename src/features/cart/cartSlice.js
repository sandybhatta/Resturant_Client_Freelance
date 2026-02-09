import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalAmount: 0,
  discountAmount: 0,
  couponCode: null,
  isCartOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    toggleCart: (state, action) => {
        state.isCartOpen = action.payload !== undefined ? action.payload : !state.isCartOpen;
    },
    addToCart: (state, action) => {
      const newItem = action.payload;
      const existingItem = state.items.find((item) => item.id === newItem.id);
      
      const quantityToAdd = newItem.quantity || 1;

      if (existingItem) {
        existingItem.quantity += quantityToAdd;
      } else {
        state.items.push({ ...newItem, quantity: quantityToAdd });
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((item) => item.id === id);
      if (item) {
        item.quantity = quantity;
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.discountAmount = 0;
      state.couponCode = null;
    },
    applyCoupon: (state, action) => {
        state.couponCode = action.payload.code;
        state.discountAmount = action.payload.discount;
    }
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon, toggleCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotalQuantity = (state) => state.cart.items.reduce((total, item) => total + item.quantity, 0);
export const selectCartSubtotal = (state) => state.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
export const selectCartTotalPrice = (state) => {
    const subtotal = selectCartSubtotal(state);
    return Math.max(0, subtotal - state.cart.discountAmount);
};

export default cartSlice.reducer;
