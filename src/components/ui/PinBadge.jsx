import { PIN_CATEGORY_META } from '../../constants/icons';

export function PinBadge({ category, showLabel = false }) {
  const meta = PIN_CATEGORY_META[category] || PIN_CATEGORY_META.lainnya;
  const Icon = meta.icon;

  return (
    <span className="pin-badge" title={meta.label}>
      <span className="pin-marker" aria-hidden="true">
        <span
          className={`pin-marker__shape pin-marker__shape--${meta.shape}`}
          style={{ backgroundColor: meta.color, color: meta.iconColor }}
        >
          <Icon size={18} strokeWidth={2.2} />
        </span>
      </span>
      {showLabel ? <span>{meta.label}</span> : null}
    </span>
  );
}
