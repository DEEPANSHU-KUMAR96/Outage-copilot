import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout } from "../features/auth/state/authSlice";
import { AUTH_EXPIRED_EVENT } from "../constants/auth";
import statusReducer from "../features/status/state/statusSlice";
import aiReducer from "../features/ai/state/aiSlice";
import emailReducer from "../features/emails/state/emailSlice";
import telegramReducer from '../features/telegram/state/telegramSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    status: statusReducer,
    ai: aiReducer,
    emails: emailReducer,
    telegram: telegramReducer,
  },
});

// The axios interceptor fires this event when a token expires.
// Listening here avoids a circular import between axios and the store.
window.addEventListener(AUTH_EXPIRED_EVENT, () => store.dispatch(logout()));
