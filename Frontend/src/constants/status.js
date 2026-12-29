export const INCIDENT_STATUS = Object.freeze({ OPEN: 'open', RESOLVED: 'resolved' });

export const POLL_INTERVAL_MS = 30000;

const STATUS_STYLES = {
  up: {
    label: 'Operational',
    badge: 'border border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  degraded: {
    label: 'Degraded',
    badge: 'border border-amber-500/25 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
  down: {
    label: 'Down',
    badge: 'border border-red-500/25 bg-red-500/15 text-red-400',
    dot: 'bg-red-400',
  },
};

const UNKNOWN_STYLE = {
  label: 'Unknown',
  badge: 'border border-white/10 bg-white/5 text-zinc-400',
  dot: 'bg-zinc-400',
};

// Single place that decides how a status looks, with a safe fallback
export const getStatusStyle = (status) => STATUS_STYLES[status] ?? UNKNOWN_STYLE;

// With a live socket, polling is only a safety net
export const LIVE_POLL_INTERVAL_MS = 120000;
