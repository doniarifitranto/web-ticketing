import { HELP_STATUS_META, STATUS_META } from '../../constants/icons';

export function StatusBadge({ status }) {
  const meta = HELP_STATUS_META[status] || STATUS_META[status];
  if (!meta) return <span>{status}</span>;

  const Icon = meta.icon;
  const borderClass = `status-badge--${meta.borderStyle || 'solid'}`;

  return (
    <span className={`status-badge ${borderClass}`}>
      <Icon size={16} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
