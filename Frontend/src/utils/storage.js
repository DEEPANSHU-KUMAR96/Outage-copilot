const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY;

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  },
  clear: () => localStorage.removeItem(TOKEN_KEY),
};
