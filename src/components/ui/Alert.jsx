import { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

const VARIANT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

export function Alert({ variant = 'info', title, children, role }) {
  const Icon = VARIANT_ICONS[variant] || Info;
  const resolvedRole = role || (variant === 'error' || variant === 'warning' ? 'alert' : 'status');

  return (
    <div className={`alert alert--${variant}`} role={resolvedRole}>
      <Icon size={20} className="alert__icon" aria-hidden="true" />
      <div>
        {title ? <p className="alert__title">{title}</p> : null}
        <div className="alert__body">{children}</div>
      </div>
    </div>
  );
}
