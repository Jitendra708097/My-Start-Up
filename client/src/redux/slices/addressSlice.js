// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import axiosClient from '../../api/axios.js';
// import toast from 'react-hot-toast';

// // Add New Address ---
// export const addUserAddress = createAsyncThunk(
//   'address/add',
//   async (addressData, { rejectWithValue }) => {
//     try {
//       // POST request to backend
//       const response = await axiosClient.post('/address/create', addressData);
//       return response.data.data; 
//     } catch (error) {
//       const message = error.response?.data?.message || 'Failed to save address';
//       toast.error(message);
//       return rejectWithValue(message);
//     }
//   }
// );

// //  Fetch All Addresses ---
// export const fetchAddresses = createAsyncThunk(
//   'address/fetch',
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await axiosClient.get('/address/');
//       return response.data.data;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.message);
//     }
//   }
// );

// // Delete existing address 
// export const deleteAddress = createAsyncThunk(
//   '/api/address/delete/:id',
//   async(id, { rejectWithValue }) => {
//     try {
//       const response = await axiosClient.delete(`/address/delete/${id}`);
//       return response.data.data;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.error);
//     }
//   }
// );

// // update customer address.
// export const updateAddress = createAsyncThunk(
//   '/api/address/update/:id',
//   async({id,updatedAddress}, { rejectWithValue }) => {
//      try {
//       const response = await axiosClient.put(`/address/update/${id}`,updatedAddress);
//       return response.data.data;
//      } catch (error) {
//       return rejectWithValue(error.response?.data?.error);
//      }
//   }
// );

// const addressSlice = createSlice({
//   name: 'address',
//   initialState: {
//     savedAddresses: [],
//     selectedAddressId: null, // For Checkout selection
//     loading: false,
//     error: null,
//   },
//   reducers: {
//     // Action to select an address during checkout
//     selectAddress: (state, action) => {
//       state.selectedAddressId = action.payload;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // --- Handle Add Address ---
//       .addCase(addUserAddress.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(addUserAddress.fulfilled, (state, action) => {
//         state.loading = false;
//         state.savedAddresses = action.payload; // Update list
//         // Auto-select the newly created address
//         if (action.payload.length > 0) {
//             state.selectedAddressId = action.payload[action.payload.length - 1]._id;
//         }
//       })
//       .addCase(addUserAddress.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // --- Handle Fetch Addresses ---
//       .addCase(fetchAddresses.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(fetchAddresses.fulfilled, (state, action) => {
//         state.loading = false;
//         state.savedAddresses = action.payload;
//         // Default select the first address if none selected
//         if (!state.selectedAddressId && action.payload.length > 0) {
//             state.selectedAddressId = action.payload[0]._id;
//         }
//       })
//       .addCase(fetchAddresses.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // delete users existing address (Not completed)
//       .addCase(deleteAddress.pending, (state, action) => {
//         state.loading = true;
//       })
//       .addCase(deleteAddress.fulfilled, (state, action) => {
//         state.loading = false;
//         state.error = null;
//       })
//       .addCase(deleteAddress.rejected, (state, action) => {

//       })

//       // update users existing address (Not completed)
//       .addCase(updateAddress.pending, (state, action) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updateAddress.fulfilled, (state, action) => {
//         state.loading = false;
//         state.error = null;
//       })
//       .addCase(updateAddress.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload.error;
//       })
//   },
// });

// export const { selectAddress } = addressSlice.actions;
// export default addressSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axios.js';
import toast from 'react-hot-toast';

// Add New Address ---
export const addUserAddress = createAsyncThunk(
  'address/add',
  async (addressData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/address/create', addressData);
      toast.success('Address added successfully');
      return response.data.data; 
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save address';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Fetch All Addresses ---
export const fetchAddresses = createAsyncThunk(
  'address/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/address/');
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch addresses';
      return rejectWithValue(message);
    }
  }
);

// Delete existing address 
export const deleteAddress = createAsyncThunk(
  'address/delete',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete(`/address/delete/${id}`);
      toast.success('Address deleted successfully');
      return id; // Return the deleted ID to remove from state
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete address';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Update customer address
export const updateAddress = createAsyncThunk(
  'address/update',
  async ({ id, updatedAddress }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(`/address/update/${id}`, updatedAddress);
      toast.success('Address updated successfully');
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update address';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

const addressSlice = createSlice({
  name: 'address',
  initialState: {
    savedAddresses: [],
    selectedAddressId: null,
    loading: false,
    error: null,
  },
  reducers: {
    selectAddress: (state, action) => {
      state.selectedAddressId = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // --- Handle Add Address ---
      .addCase(addUserAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addUserAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.savedAddresses = action.payload;
        // Auto-select the newly created address
        if (action.payload.length > 0) {
          state.selectedAddressId = action.payload[action.payload.length - 1]._id;
        }
      })
      .addCase(addUserAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Handle Fetch Addresses ---
      .addCase(fetchAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.loading = false;
        state.savedAddresses = action.payload;
        // Default select the first address if none selected
        if (!state.selectedAddressId && action.payload.length > 0) {
          state.selectedAddressId = action.payload[0]._id;
        }
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Handle Delete Address ---
      .addCase(deleteAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.loading = false;
        // Remove deleted address from the list
        state.savedAddresses = state.savedAddresses.filter(
          addr => addr._id !== action.payload
        );
        // If deleted address was selected, clear selection
        if (state.selectedAddressId === action.payload) {
          state.selectedAddressId = state.savedAddresses.length > 0 
            ? state.savedAddresses[0]._id 
            : null;
        }
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Handle Update Address ---
      .addCase(updateAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.loading = false;
        // Update the address in the list
        const index = state.savedAddresses.findIndex(
          addr => addr._id === action.payload._id
        );
        if (index !== -1) {
          state.savedAddresses[index] = action.payload;
        }
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { selectAddress, clearError } = addressSlice.actions;
export default addressSlice.reducer;