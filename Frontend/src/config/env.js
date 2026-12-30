// Empty in development: the Vite proxy forwards /api and /socket.io to the backend.
// In production, set it to the backend origin, for example https://xyz.up.railway.app
// (no trailing slash and no /api).
export const API_ORIGIN = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') ||
  ''
).replace(/\/$/, '');

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL ||
  (API_ORIGIN ? `${API_ORIGIN}/api` : '/api')).replace(/\/$/, '');

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';