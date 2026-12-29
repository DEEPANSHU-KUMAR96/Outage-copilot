import StatusBadge from '../../../components/ui/StatusBadge';

export default function ServiceList({ services }) {
  if (services.length === 0) {
    return <p className="py-4 text-sm text-zinc-400">No services are being monitored yet.</p>;
  }

  return (
    <ul className="divide-y divide-white/[0.06]">
      {services.map((service) => (
        <li key={service.key} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{service.name}</p>
              <p className="truncate text-xs text-zinc-400">
                {service.lastError ??
                  (typeof service.responseTimeMs === 'number'
                    ? `${service.responseTimeMs} ms`
                    : 'Monitored endpoint')}
              </p>
            </div>
          </div>
          <StatusBadge status={service.status} />
        </li>
      ))}
    </ul>
  );
}
