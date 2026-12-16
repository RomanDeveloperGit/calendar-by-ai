import { useEffect } from 'react';

import { useUnit } from 'effector-react';

import {
  REMINDER_POLL_INTERVAL_MS,
  reminderCheckRequested,
} from '@/entities/task';

import { unlockNotificationSound } from '@/shared/lib';

const UNLOCK_EVENTS = ['pointerdown', 'keydown'] as const;

export const ReminderScheduler = () => {
  const checkReminders = useUnit(reminderCheckRequested);

  useEffect(() => {
    checkReminders();

    const interval = window.setInterval(
      () => checkReminders(),
      REMINDER_POLL_INTERVAL_MS,
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkReminders();
      }
    };

    const unlock = () => {
      unlockNotificationSound();
      for (const event of UNLOCK_EVENTS) {
        document.removeEventListener(event, unlock);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    for (const event of UNLOCK_EVENTS) {
      document.addEventListener(event, unlock);
    }

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      for (const event of UNLOCK_EVENTS) {
        document.removeEventListener(event, unlock);
      }
    };
  }, [checkReminders]);

  return null;
};
