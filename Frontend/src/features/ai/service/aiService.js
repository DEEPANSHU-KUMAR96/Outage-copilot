import { api } from '../../../api/axiosInstance';

export const aiService = {
  generateDraft: (payload) => api.post('/ai/draft', payload, { timeout: 30000 }),
};