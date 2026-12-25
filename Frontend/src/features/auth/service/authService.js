import { api } from '../../../api/axiosInstance';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (details) => api.post('/auth/register', details),
  getMe: () => api.get('/auth/me'),
  clearSession: () => api.post('/auth/logout'),
};