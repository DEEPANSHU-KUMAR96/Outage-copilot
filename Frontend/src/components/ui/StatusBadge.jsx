import { getStatusStyle } from '../../constants/status';

export default function StatusBadge({ status }) {
  const { label, badge } = getStatusStyle(status);

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
      {label}
    </span>
  );
}