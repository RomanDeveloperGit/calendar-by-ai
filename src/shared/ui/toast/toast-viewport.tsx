import { useEffect } from 'react';

import { useUnit } from 'effector-react';

import {
  $toasts as _toasts,
  type Toast,
  toastDismissed as _toastDismissed,
  type ToastKind,
} from './toast';

import styles from './toast-viewport.module.css';

// Любое уведомление должно оставаться на экране не меньше 5 секунд.
const AUTO_DISMISS_MS: Record<ToastKind, number> = {
  info: 6500,
  success: 6000,
  error: 9000,
};

type ToastItemProps = {
  toast: Toast;
  onDismiss: (id: string) => void;
};

const ToastItem = ({ toast, onDismiss }: ToastItemProps) => {
  useEffect(() => {
    const timeout = window.setTimeout(
      () => onDismiss(toast.id),
      AUTO_DISMISS_MS[toast.kind],
    );

    return () => window.clearTimeout(timeout);
  }, [toast.id, toast.kind, onDismiss]);

  return (
    <div
      className={styles.toast}
      data-kind={toast.kind}
      role={toast.kind === 'error' ? 'alert' : 'status'}
    >
      <span className={styles.message}>{toast.message}</span>
      <button
        type="button"
        className={styles.close}
        onClick={() => onDismiss(toast.id)}
        aria-label="Закрыть уведомление"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 4L10 10M10 4L4 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

export const ToastViewport = () => {
  const [$toasts, toastDismissed] = useUnit([_toasts, _toastDismissed]);

  return (
    <div className={styles.viewport} aria-live="polite">
      {$toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={toastDismissed} />
      ))}
    </div>
  );
};
