import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axios';


// 1. Add Item to Cart (UPDATED to support customization)
export const addToCartItems = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity, customization, customPrice }, { rejectWithValue }) => {
    try {
      // Backend expects { productId, quantity, customization?, customPrice? }
      const payload = { productId, quantity };
      
      // Only add customization fields if product is customizable
      if (customization && customization.length > 0) {
        payload.customization = customization;
        payload.customPrice = customPrice;
      }
      
      const response = await axiosClient.post('/cart/add', payload);
      return response.data; 
    } catch (error) {
      // Return entire error object to check for 409 Conflict later
      return rejectWithValue(error.response?.data || { message: "Failed to add item" });
    }
  }
);

// 2. Get Cart Items
export const getCartItems = createAsyncThunk(
  'cart/getItems',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/cart/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to load cart" });
    }
  }
);

// 3. // This is important for customizable products where same product
      // can exist multiple times with different customizations
export const removeItemFromCart = createAsyncThunk(
  'cart/removeItem',
  async (itemId, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete(`/cart/item/${itemId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to remove item" });
    }
  }
);

// 4. Clear Cart
export const clearAllCartItems = createAsyncThunk(
  'cart/clearItems',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete('/cart/');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to clear cart" });
    }
  }
);

// 5. Update Item Quantity (UPDATED to use itemId instead of productId)
export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateItemQuantity',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      // Changed from productId to itemId for proper identification
      // Changed from PUT to PATCH method
      const response = await axiosClient.patch(`/cart/item/${itemId}`, { quantity });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to update quantity" });
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],           // Array of cart items with customization details
    shopId: null,        // The Shop ID the current cart belongs to
    total: 0,            // Total cart amount
    loading: false,      // Global loading state for cart actions
    error: null,         // General errors (Network, etc.)
    conflictError: null  // SPECIFIC error for "Different Shop" conflict
  },
  reducers: {
    // Synchronous reducer to clear conflict message without calling API
    resetConflictError: (state) => {
      state.conflictError = null;
    },
    
    clearError: (state) => {
      state.error = null;
    },

    // Reset entire cart state (useful for logout)
    resetCart: (state) => {
      state.items = [];
      state.shopId = null;
      state.total = 0;
      state.loading = false;
      state.error = null;
      state.conflictError = null;
    }
  },
  extraReducers: (builder) => {
    builder

      // 1. GET CART ITEMS
      .addCase(getCartItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCartItems.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload.data || action.payload.cart || action.payload;
        state.items = data?.items || [];
        state.total = data?.totalAmount || 0;
        
        if (data?.shopId) {
          state.shopId = typeof data.shopId === 'object' ? data.shopId._id : data.shopId;
        } else {
          state.shopId = null;
        }
      })
      .addCase(getCartItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Could not fetch cart";
      })

      // 2. ADD TO CART
      .addCase(addToCartItems.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.conflictError = null;
      })
      .addCase(addToCartItems.fulfilled, (state, action) => {
        state.loading = false;

        const data = action.payload.data || action.payload.cart || action.payload;
        
        state.items = data?.items || [];
        state.total = data?.totalAmount || 0;
        
        // Update shopId in case it was the first item
        if (data?.shopId) {
          state.shopId = typeof data.shopId === 'object' ? data.shopId._id : data.shopId;
        }
      })
      .addCase(addToCartItems.rejected, (state, action) => {
        state.loading = false;
        
        if (action.payload && action.payload.error === "CONFLICT") {
          state.conflictError = action.payload.message; // "Clear cart?" message
        } else {
          state.error = action.payload?.message || "Failed to add item";
        }
      })

      // 3. REMOVE ITEM
      .addCase(removeItemFromCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeItemFromCart.fulfilled, (state, action) => {
        state.loading = false;
        
        // Handle different response structures
        const data = action.payload.data || action.payload.cart || action.payload;
        
        state.items = data?.items || [];
        state.total = data?.totalAmount || 0;
        
        // Clear shopId if cart becomes empty
        if (!state.items || state.items.length === 0) {
          state.shopId = null;
        }
      })
      .addCase(removeItemFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to remove item";
      })

      // 4. CLEAR ALL ITEMS
      .addCase(clearAllCartItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearAllCartItems.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
        state.shopId = null;
        state.total = 0;
        state.conflictError = null;
        state.error = null;
      })
      .addCase(clearAllCartItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to clear cart";
      })

      // 5. UPDATE ITEM QUANTITY
      .addCase(updateCartItemQuantity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCartItemQuantity.fulfilled, (state, action) => {
        state.loading = false;
        
        // Handle different response structures
        const data = action.payload.data || action.payload.cart || action.payload;
        
        state.items = data?.items || [];
        state.total = data?.totalAmount || 0;
      })
      .addCase(updateCartItemQuantity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to update quantity";
      });
  },
});

export const { resetConflictError, clearError, resetCart } = cartSlice.actions;

// Export selectors (optional but useful)
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => state.cart.total;
export const selectCartShopId = (state) => state.cart.shopId;
export const selectCartLoading = (state) => state.cart.loading;
export const selectCartError = (state) => state.cart.error;
export const selectConflictError = (state) => state.cart.conflictError;
export const selectCartItemCount = (state) => state.cart.items.reduce((count, item) => count + item.quantity, 0);

// Export reducer
export default cartSlice.reducer;