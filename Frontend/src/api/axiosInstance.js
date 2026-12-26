import axios from 'axios';
import { AUTH_EXPIRED_EVENT } from '../constants/auth';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data?.data ?? response.data,
  (error) => {
    const isProtectedRequest = /^\/(?:auth\/me|emails|ai)(?:\/|$)/.test(
      error.config?.url || ''
    );
    if (error.response?.status === 401 && isProtectedRequest) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    const message =
      error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);
