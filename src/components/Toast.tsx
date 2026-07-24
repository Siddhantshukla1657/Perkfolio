import { useEffect } from 'react';
import { CheckCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'info';
  onDismiss: () => void;
}

export function Toast({ message, type, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="toast" onClick={onDismiss} style={{ cursor: 'pointer' }}>
      <CheckCircle size={14} style={{ color: type === 'success' ? 'var(--accent)' : 'var(--unaware)', flexShrink: 0 }} />
      <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>{message}</span>
    </div>
  );
}
