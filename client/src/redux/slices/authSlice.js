import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axios';

// Track pending auth checks to prevent duplicate requests
let checkAuthPromise = null;

// Action to handle Google login  
const loginByGoogle = createAsyncThunk(
  'auth/loginByGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/auth/google');
      return response.data; // Assuming the response contains user and token
    } 
    catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Action to handle staff-login 
const loginByStaff = createAsyncThunk(
  'auth/loginByStaff',
  async (staffCredentials, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/auth/staff-login', staffCredentials);
      return response.data.user;
    } 
    catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Action to handle logout 
const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => { 
    try {
      await axiosClient.post('/auth/logout');
      return {}; // No data needed for logout
    }
    catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Action to check auth for persistent login on web app 
// With deduplication to prevent duplicate requests
const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => { 
    try {
      // If a request is already in progress, reuse the same promise
      if (checkAuthPromise) {
        return await checkAuthPromise;
      }

      // Create new promise and store it
      checkAuthPromise = axiosClient.get('/auth/check-auth')
        .then(response => {
          console.log("Auth check response: ", response);
          checkAuthPromise = null; // Clear after completion
          return response.data;
        })
        .catch(error => {
          checkAuthPromise = null; // Clear on error too
          throw error;
        });

      return await checkAuthPromise;
    }
    catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Action to delete account
const deleteAccount = createAsyncThunk(
  'auth/deleteAccount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete('/user/me');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticate: false,
    user: null,
    loading: false,
    error: null,
  },  

  reducers: {
    // Direct action to set auth user (used by AuthSuccess page)
    setAuthUser: (state, action) => {
      state.isAuthenticate = true;
      state.user = action.payload.user;
      state.loading = false;
      state.error = null;
    },
    clearAuth: (state) => {
      state.isAuthenticate = false;
      state.user = null;
      state.error = null;
    }
  },

  extraReducers: (builder) => builder

    // loginByGoogle
    .addCase(loginByGoogle.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(loginByGoogle.fulfilled, (state, action) => {
      state.isAuthenticate = !!action.payload.data; // Assuming payload contains user data
      state.user = action.payload.data; // Assuming payload contains user data
      state.loading = false;
      state.error = null;
    })
    .addCase(loginByGoogle.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Login failed';
    })

    // loginByStaff
    .addCase(loginByStaff.pending, (state) => {
      state.loading = true; 
      state.error = null;
    })
    .addCase(loginByStaff.fulfilled, (state, action) => {
      state.isAuthenticate = !!action.payload.data; // Assuming payload contains user data
      state.user = action.payload.data; // Assuming payload contains user data
      state.loading = false;
      state.error = null;
    })
    .addCase(loginByStaff.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Login failed';
    })

    // logout 
    .addCase(logout.pending, (state) => {
      state.loading = true; 
      state.error = null;
    })
    .addCase(logout.fulfilled, (state) => {
      state.isAuthenticate = false;
      state.user = null;
      state.loading = false;
      state.error = null;
    })
    .addCase(logout.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Logout failed';
    })

    // check user is already authenticated
    .addCase(checkAuth.pending, (state) => {
      state.loading = true; 
      state.error = null;
    })
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.isAuthenticate = !!action.payload.data; // Assuming payload contains user data
      state.user = action.payload.data; // Assuming payload contains user data
      state.loading = false;
      state.error = null;
    })
    .addCase(checkAuth.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Authentication check failed';
    })

    // delete existing users account 
    .addCase(deleteAccount.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(deleteAccount.fulfilled, (state) => {
      state.isAuthenticate = false;
      state.user = null;
      state.loading = false;
      state.error = null;
    })
    .addCase(deleteAccount.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Failed to delete account';
    }),
});

export default authSlice.reducer;
export { loginByGoogle, loginByStaff, logout, checkAuth, deleteAccount };
export const { setAuthUser, clearAuth } = authSlice.actions;