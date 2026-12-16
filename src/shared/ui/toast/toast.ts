import { createEvent, createStore } from 'effector';

export type ToastKind = 'info' | 'success' | 'error';

export type Toast = {
  id: string;
  kind: ToastKind;
  message: string;
};

export type NotifyPayload = {
  kind: ToastKind;
  message: string;
};

const MAX_VISIBLE = 4;

export const notify = createEvent<NotifyPayload>();
export const toastDismissed = createEvent<string>();

export const notifySuccess = (message: string): NotifyPayload => ({
  kind: 'success',
  message,
});

export const notifyError = (message: string): NotifyPayload => ({
  kind: 'error',
  message,
});

export const notifyInfo = (message: string): NotifyPayload => ({
  kind: 'info',
  message,
});

export const $toasts = createStore<Toast[]>([])
  .on(notify, (toasts, { kind, message }) =>
    [...toasts, { id: crypto.randomUUID(), kind, message }].slice(-MAX_VISIBLE),
  )
  .on(toastDismissed, (toasts, id) =>
    toasts.filter((toast) => toast.id !== id),
  );
