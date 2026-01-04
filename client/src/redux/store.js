import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import addressReducer from './slices/addressSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer, // authentication reducer
    cart: cartReducer, // shopping cart reducer
    address: addressReducer // user address reducer
  },
});