import { createEffect, createEvent, createStore, sample } from 'effector';

import { playNotificationSound } from '@/shared/lib';
import { notify } from '@/shared/ui';

import { taskStorage } from '../api/task-storage';
import {
  collectDueReminders,
  loadFiredReminderKeys,
  loadNotificationSettings,
  type NotificationSettingKey,
  type NotificationSettings,
  type ReminderEvent,
  saveFiredReminderKeys,
  saveNotificationSettings,
} from '../lib/reminders';

export const REMINDER_POLL_INTERVAL_MS = 15_000;
export const REMINDER_WINDOW_MS = 60_000;

export const remindersPermissionRequested = createEvent();
export const reminderCheckRequested = createEvent();
export const reminderSettingsChanged = createEvent<NotificationSettingKey>();
export const settingsDialogOpened = createEvent();
export const settingsDialogClosed = createEvent();

const deliverReminder = (reminder: ReminderEvent) => {
  playNotificationSound();

  if (
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted'
  ) {
    try {
      // silent: true — звучит наш собственный сигнал, а не системный дубль.
      new Notification(reminder.title, {
        body: reminder.message,
        silent: true,
      });
    } catch {
      // Браузер не дал показать системное уведомление — останется тост.
    }
  }

  notify({ kind: 'info', message: reminder.message });
};

export const requestNotificationPermissionFx = createEffect(() => {
  if (typeof Notification === 'undefined') {
    return 'denied' as NotificationPermission;
  }

  if (Notification.permission !== 'default') {
    return Notification.permission;
  }

  return Notification.requestPermission();
});

export const scanRemindersFx = createEffect(
  async (params: { now: Date; settings: NotificationSettings }) => {
    const days = await taskStorage.readAll();
    const firedKeys = loadFiredReminderKeys(params.now);
    const due = collectDueReminders({
      now: params.now,
      days,
      settings: params.settings,
      isAlreadyFired: (fireKey) => firedKeys.has(fireKey),
      windowMs: REMINDER_WINDOW_MS,
    });

    for (const reminder of due) {
      firedKeys.add(`${reminder.dateKey}|${reminder.task.id}|${reminder.kind}`);
      deliverReminder(reminder);
    }

    if (due.length > 0) {
      saveFiredReminderKeys(firedKeys, params.now);
    }

    return due;
  },
);

export const $notificationSettings = createStore<NotificationSettings>(
  loadNotificationSettings(),
).on(reminderSettingsChanged, (settings, key) => {
  const next = { ...settings, [key]: !settings[key] };
  saveNotificationSettings(next);

  return next;
});

export const $isSettingsDialogOpen = createStore(false)
  .on(settingsDialogOpened, () => true)
  .on(settingsDialogClosed, () => false);

export const $notificationPermission = createStore<NotificationPermission>(
  typeof Notification === 'undefined' ? 'denied' : Notification.permission,
).on(requestNotificationPermissionFx.doneData, (_, permission) => permission);

sample({
  clock: remindersPermissionRequested,
  target: requestNotificationPermissionFx,
});

sample({
  clock: requestNotificationPermissionFx.fail,
  fn: () => ({
    kind: 'error' as const,
    message: 'Не удалось запросить доступ к уведомлениям',
  }),
  target: notify,
});

sample({
  clock: reminderCheckRequested,
  source: $notificationSettings,
  fn: (settings): { now: Date; settings: NotificationSettings } => ({
    now: new Date(),
    settings,
  }),
  target: scanRemindersFx,
});

sample({
  clock: scanRemindersFx.fail,
  fn: () => ({
    kind: 'error' as const,
    message: 'Не удалось проверить напоминания',
  }),
  target: notify,
});
