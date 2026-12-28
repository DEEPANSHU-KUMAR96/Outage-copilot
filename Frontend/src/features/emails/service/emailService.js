import { api } from '../../../api/axiosInstance';

export const emailService = {
  send: (payload) => api.post('/emails', payload),
  getStatus: (jobId) => api.get(`/emails/${jobId}`),
};