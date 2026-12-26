import StatusBadge from '../../../components/ui/StatusBadge';
import { INCIDENT_STATUS } from '../../../constants/status';
import { formatDateTime, formatDuration } from '../../../utils/formatters';

const getDuration = (incident) => {
  const end = incident.resolvedAt ? new Date(incident.resolvedAt) : new Date();
  return formatDuration(end - new Date(incident.startedAt));
};

export default function IncidentList({ incidents }) {
  if (incidents.length === 0) {
    return <p className="py-3 text-sm text-gray-500">No incidents recorded.</p>;
  }

  return (
    <ul className="divide-y divide-gray-100">
      {incidents.map((incident) => {
        const isOpen = incident.status === INCIDENT_STATUS.OPEN;

        return (
          <li key={incident._id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{incident.serviceName}</p>
              <p className="text-xs text-gray-500">
                {formatDateTime(incident.startedAt)} · {getDuration(incident)}
                {isOpen ? ' so far' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={incident.severity} />
              <span className="text-xs text-gray-500">{isOpen ? 'Open' : 'Resolved'}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}