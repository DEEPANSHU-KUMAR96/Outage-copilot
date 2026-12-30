import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import { authService } from '../service/authService';

// Wraps a service call so every thunk handles errors the same way
const createAuthThunk = (type, serviceCall) =>
  createAsyncThunk(type, async (payload, { rejectWithValue }) => {
    try {
      return await serviceCall(payload);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  });

export const googleLogin = createAuthThunk('auth/google', authService.googleLogin);
export const loginUser = createAuthThunk('auth/login', authService.login);
export const registerUser = createAuthThunk('auth/register', authService.register);
export const restoreSession = createAuthThunk('auth/restore', authService.getMe);
export const logout = createAsyncThunk('auth/logout', async () => authService.clearSession());

const initialState = {
  user: null,
  isInitializing: true,
  isSubmitting: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isInitializing = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isInitializing = false;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      .addMatcher(isAnyOf(loginUser.pending, registerUser.pending, googleLogin.pending ), (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(loginUser.fulfilled, registerUser.fulfilled, googleLogin.fulfilled), (state, action) => {
        state.isSubmitting = false;
        state.user = action.payload;
      })
      .addMatcher(isAnyOf(loginUser.rejected, registerUser.rejected, googleLogin.rejected), (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { clearAuthError } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectIsInitializing = (state) => state.auth.isInitializing;
export const selectIsSubmitting = (state) => state.auth.isSubmitting;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;