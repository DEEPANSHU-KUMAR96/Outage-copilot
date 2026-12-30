import { TOKEN_KEY } from '../constants/auth';

export const tokenStorage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      console.log('[auth] token saved');
    } catch (error) {
      console.error('[auth] could not save token:', error);
    }
  },
  clear: () => {
    console.trace('[auth] token cleared'); // temporary, remove after debugging
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore
    }
  },
};