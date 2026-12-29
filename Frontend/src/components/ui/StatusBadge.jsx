import { getStatusStyle } from '../../constants/status';

export default function StatusBadge({ status }) {
  const { label, badge, dot } = getStatusStyle(status);

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span>{label}</span>
    </span>
  );
}
