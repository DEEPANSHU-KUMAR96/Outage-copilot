import StatusBadge from '../../../components/ui/StatusBadge';
import { getStatusStyle } from '../../../constants/status';

export default function ServiceList({ services }) {
  if (services.length === 0) {
    return <p className="py-3 text-sm text-gray-500">No services are being monitored yet.</p>;
  }

  return (
    <ul className="divide-y divide-gray-100">
      {services.map((service) => (
        <li key={service.key} className="flex items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${getStatusStyle(service.status).dot}`} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{service.name}</p>
              <p className="text-xs text-gray-500">
                {service.lastError ?? `${service.responseTimeMs} ms`}
              </p>
            </div>
          </div>
          <StatusBadge status={service.status} />
        </li>
      ))}
    </ul>
  );
}