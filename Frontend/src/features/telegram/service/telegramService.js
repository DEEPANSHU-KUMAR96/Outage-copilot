import { api } from '../../../api/axiosInstance';

export const telegramService = {
  getStatus: () => api.get('/telegram'),
  createLink: () => api.post('/telegram/link'),
  disconnect: () => api.delete('/telegram'),
};