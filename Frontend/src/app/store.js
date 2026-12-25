import { configureStore } from '@reduxjs/toolkit';
import authReducer, { logout } from '../features/auth/state/authSlice';
import { AUTH_EXPIRED_EVENT } from '../constants/auth';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

// The axios interceptor fires this event when a token expires.
// Listening here avoids a circular import between axios and the store.
window.addEventListener(AUTH_EXPIRED_EVENT, () => store.dispatch(logout()));