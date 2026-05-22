import type { Alert as AlertT } from '../types';

interface Props {
  alert: AlertT;
  onClose: () => void;
}

const icons: Record<string, string> = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
};

export default function AlertBanner({ alert, onClose }: Props) {
  return (
    <div className={`alert alert--${alert.type}`}>
      <div className="alert__body">
        <span className="alert__icon">{icons[alert.type]}</span>
        <span className="alert__msg">{alert.message}</span>
      </div>
      <button className="alert__close" onClick={onClose} aria-label="Close alert">
        ×
      </button>
    </div>
  );
}
