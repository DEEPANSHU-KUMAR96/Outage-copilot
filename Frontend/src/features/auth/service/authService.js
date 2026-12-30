import { api } from '../../../api/axiosInstance';
import { tokenStorage } from '../../../utils/storage';

const saveTokenIfPresent = (data) => {
  if (data?.token) {
    tokenStorage.set(data.token);
  }
  return data?.user ?? data;
};

export const authService = {
  googleLogin: async (credential) => saveTokenIfPresent(await api.post('/auth/google', { credential })),
  login: async (credentials) => saveTokenIfPresent(await api.post('/auth/login', credentials)),
  register: async (details) => saveTokenIfPresent(await api.post('/auth/register', details)),
  getMe: async () => saveTokenIfPresent(await api.get('/auth/me')),
  clearSession: () => {
    tokenStorage.clear();
    return api.post('/auth/logout');
  },
};
