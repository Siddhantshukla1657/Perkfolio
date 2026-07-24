import { CheckCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'info';
  onDismiss: () => void;
}

export function Toast({ message, type, onDismiss }: ToastProps) {
  // Auto-dismiss after 3 seconds
  setTimeout(onDismiss, 3000);

  return (
    <div
      className={`toast toast--${type}`}
      role="status"
      aria-live="polite"
      onClick={onDismiss}
    >
      <CheckCircle size={16} className="toast__icon" style={{ color: type === 'success' ? 'var(--color-claimed)' : 'var(--color-unaware)' }} />
      <span>{message}</span>
    </div>
  );
}
