import { getStatusStyle } from '../../../constants/status';
import { formatTimeAgo } from '../../../utils/formatters';

export default function AlertBanner({ openIncidents }) {
  if (openIncidents.length === 0) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
        All monitored services are operational.
      </div>
    );
  }

  return (
    <div role="alert" className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4">
      {openIncidents.map((incident) => (
        <div key={incident._id}>
          <p className="font-medium text-red-800">
            {incident.serviceName} is {getStatusStyle(incident.severity).label.toLowerCase()}
          </p>
          <p className="text-sm text-red-700">
            Started {formatTimeAgo(incident.startedAt)}
            {incident.lastError ? ` · ${incident.lastError}` : ''}
          </p>
        </div>
      ))}
    </div>
  );
}