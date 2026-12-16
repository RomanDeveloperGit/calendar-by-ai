import { z } from 'zod';

import {
  getTaskEndAt,
  getTaskEndTime,
  getTaskStartAt,
  type Task,
} from './task';

export const notificationSettingsSchema = z.object({
  remindStart30: z.boolean(),
  remindStart10: z.boolean(),
  remindStart: z.boolean(),
  remindEnd30: z.boolean(),
  remindEnd10: z.boolean(),
  remindEnd: z.boolean(),
});

export type NotificationSettings = z.infer<typeof notificationSettingsSchema>;

export type NotificationSettingKey = keyof NotificationSettings;

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  remindStart30: true,
  remindStart10: true,
  remindStart: true,
  remindEnd30: true,
  remindEnd10: true,
  remindEnd: true,
};

export const NOTIFICATION_SETTINGS_STORAGE_KEY =
  'planner:notification-settings:v1';

const FIRED_REMINDERS_STORAGE_KEY = 'planner:fired-reminders:v1';

const FIRED_REMINDERS_TTL_MS = 2 * 24 * 60 * 60 * 1000;

export const parseNotificationSettings = (
  raw: unknown,
): NotificationSettings => {
  const result = notificationSettingsSchema.safeParse(raw);

  return result.success ? result.data : DEFAULT_NOTIFICATION_SETTINGS;
};

export const loadNotificationSettings = (): NotificationSettings => {
  try {
    const raw = localStorage.getItem(NOTIFICATION_SETTINGS_STORAGE_KEY);

    return parseNotificationSettings(raw === null ? null : JSON.parse(raw));
  } catch {
    return DEFAULT_NOTIFICATION_SETTINGS;
  }
};

export const saveNotificationSettings = (settings: NotificationSettings) => {
  try {
    localStorage.setItem(
      NOTIFICATION_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    );
  } catch {
    // Настройки не сохранились — работаем с текущими до перезагрузки.
  }
};

const firedRemindersSchema = z.record(z.string(), z.number());

export const loadFiredReminderKeys = (now: Date): Set<string> => {
  try {
    const raw = localStorage.getItem(FIRED_REMINDERS_STORAGE_KEY);

    if (raw === null) {
      return new Set();
    }

    const parsed = firedRemindersSchema.safeParse(JSON.parse(raw));

    if (!parsed.success) {
      return new Set();
    }

    const threshold = now.getTime() - FIRED_REMINDERS_TTL_MS;

    return new Set(
      Object.entries(parsed.data)
        .filter(([, firedAt]) => firedAt >= threshold)
        .map(([key]) => key),
    );
  } catch {
    return new Set();
  }
};

export const saveFiredReminderKeys = (keys: Set<string>, now: Date) => {
  try {
    localStorage.setItem(
      FIRED_REMINDERS_STORAGE_KEY,
      JSON.stringify(
        Object.fromEntries([...keys].map((key) => [key, now.getTime()])),
      ),
    );
  } catch {
    // Не критично: при следующем опросе напоминание может прийти повторно.
  }
};

export type ReminderKind = NotificationSettingKey;

type ReminderRule = {
  kind: ReminderKind;
  title: string;
  leadMinutes: number;
  anchorsToEnd: boolean;
  message: (task: Task, endTime: string) => string;
};

const REMINDER_RULES: readonly ReminderRule[] = [
  {
    kind: 'remindStart30',
    title: 'Скоро начало',
    leadMinutes: 30,
    anchorsToEnd: false,
    message: (task) =>
      `«${task.title}» начнётся в ${task.time} — через 30 минут. Есть время собраться.`,
  },
  {
    kind: 'remindStart10',
    title: 'Почти пора',
    leadMinutes: 10,
    anchorsToEnd: false,
    message: (task) =>
      `«${task.title}» стартует в ${task.time} — осталось 10 минут. Пора переключаться.`,
  },
  {
    kind: 'remindStart',
    title: 'Пора начинать',
    leadMinutes: 0,
    anchorsToEnd: false,
    message: (task) => `«${task.title}» — время начинать. Удачи!`,
  },
  {
    kind: 'remindEnd30',
    title: 'Полчаса до финиша',
    leadMinutes: 30,
    anchorsToEnd: true,
    message: (task, endTime) =>
      `«${task.title}» закончится в ${endTime} — осталось 30 минут. Всё по плану?`,
  },
  {
    kind: 'remindEnd10',
    title: 'Скоро финиш',
    leadMinutes: 10,
    anchorsToEnd: true,
    message: (task, endTime) =>
      `«${task.title}» завершится в ${endTime} — осталось 10 минут. Пора закругляться.`,
  },
  {
    kind: 'remindEnd',
    title: 'Время дела вышло',
    leadMinutes: 0,
    anchorsToEnd: true,
    message: (task, endTime) =>
      `«${task.title}» — время вышло (${endTime}). Можно выдохнуть.`,
  },
];

export type ReminderEvent = {
  kind: ReminderKind;
  dateKey: string;
  task: Task;
  targetAt: Date;
  title: string;
  message: string;
};

export const collectDueReminders = (params: {
  now: Date;
  days: Record<string, Task[]>;
  settings: NotificationSettings;
  isAlreadyFired: (fireKey: string) => boolean;
  windowMs: number;
}): ReminderEvent[] => {
  const { now, days, settings, isAlreadyFired, windowMs } = params;
  const due: ReminderEvent[] = [];

  for (const [dateKey, tasks] of Object.entries(days)) {
    for (const task of tasks) {
      if (task.isDone) {
        continue;
      }

      const startAt = getTaskStartAt(dateKey, task.time);
      const endAt = getTaskEndAt(dateKey, task);

      if (!startAt || !endAt) {
        continue;
      }

      const endTime = getTaskEndTime(task.time, task.durationMinutes);

      for (const rule of REMINDER_RULES) {
        if (!settings[rule.kind]) {
          continue;
        }

        const anchorAt = rule.anchorsToEnd ? endAt : startAt;
        const targetAt = new Date(
          anchorAt.getTime() - rule.leadMinutes * 60_000,
        );
        const elapsed = now.getTime() - targetAt.getTime();

        if (elapsed < 0 || elapsed > windowMs) {
          continue;
        }

        const fireKey = `${dateKey}|${task.id}|${rule.kind}`;

        if (isAlreadyFired(fireKey)) {
          continue;
        }

        due.push({
          kind: rule.kind,
          dateKey,
          task,
          targetAt,
          title: rule.title,
          message: rule.message(task, endTime),
        });
      }
    }
  }

  return due;
};
