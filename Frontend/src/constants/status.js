export const INCIDENT_STATUS = Object.freeze({ OPEN: 'open', RESOLVED: 'resolved' });

export const POLL_INTERVAL_MS = 30000;

const STATUS_STYLES = {
  up: { label: 'Operational', badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  degraded: { label: 'Degraded', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  down: { label: 'Down', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

const UNKNOWN_STYLE = { label: 'Unknown', badge: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };

// Single place that decides how a status looks, with a safe fallback
export const getStatusStyle = (status) => STATUS_STYLES[status] ?? UNKNOWN_STYLE;