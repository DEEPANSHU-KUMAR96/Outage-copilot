import { getStatusStyle } from '../../../constants/status';
import { formatTimeAgo } from '../../../utils/formatters';

export default function AlertBanner({ openIncidents }) {
  if (openIncidents.length === 0) {
    return (
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-4 py-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-400">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <span>All monitored services are operational.</span>
        </div>
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-zinc-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>60s probe cadence · Telegram alerts active</span>
        </div>
      </div>
    );
  }

  return (
    <div role="alert" className="space-y-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
      {openIncidents.map((incident) => (
        <div key={incident._id} className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-red-300">
            {incident.serviceName} is {getStatusStyle(incident.severity).label.toLowerCase()}
          </p>
          <p className="text-xs text-red-400/90">
            Started {formatTimeAgo(incident.startedAt)}
            {incident.lastError ? ` · ${incident.lastError}` : ''}
          </p>
        </div>
      ))}
    </div>
  );
}
