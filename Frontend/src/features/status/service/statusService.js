import { api } from '../../../api/axiosInstance';

const toArray = (res, key) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.[key])) return res[key];
  if (Array.isArray(res?.data)) return res.data;
  return [];
};

export const statusService = {
  // Both requests run in parallel, so the dashboard loads with a single wait
  getDashboard: async () => {
    const [servicesRes, incidentsRes] = await Promise.all([
      api.get('/status'),
      api.get('/status/incidents'),
    ]);
    return {
      services: toArray(servicesRes, 'services'),
      incidents: toArray(incidentsRes, 'incidents'),
    };
  },
};


