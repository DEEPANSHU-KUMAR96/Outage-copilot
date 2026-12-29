import StatusBadge from '../../../components/ui/StatusBadge';
import { INCIDENT_STATUS } from '../../../constants/status';
import { formatDateTime, formatDuration } from '../../../utils/formatters';

const getDuration = (incident) => {
  const end = incident.resolvedAt ? new Date(incident.resolvedAt) : new Date();
  return formatDuration(end - new Date(incident.startedAt));
};

export default function IncidentList({ incidents }) {
  if (incidents.length === 0) {
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm text-zinc-400">
        No incidents recorded.
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {incidents.map((incident) => {
        const isOpen = incident.status === INCIDENT_STATUS.OPEN;

        return (
          <li
            key={incident._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                  <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                  <path d="M12 9v4M12 17h.01" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{incident.serviceName}</p>
                <p className="truncate text-xs text-zinc-400">
                  {formatDateTime(incident.startedAt)} · {getDuration(incident)}
                  {isOpen ? ' so far' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={incident.severity} />
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                {isOpen ? 'Open' : 'Resolved'}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
