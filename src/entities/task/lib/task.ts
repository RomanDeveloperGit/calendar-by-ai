import { z } from 'zod';

import { dateKeySchema, parseDateKey } from '@/shared/lib';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const taskTimeSchema = z
  .string()
  .regex(TIME_PATTERN, 'Укажите время в формате ЧЧ:ММ');

export const MIN_TASK_DURATION_MINUTES = 5;
export const MAX_TASK_DURATION_MINUTES = 24 * 60;
export const DEFAULT_TASK_DURATION_MINUTES = 60;

export const taskDurationSchema = z.coerce
  .number({ error: 'Укажите длительность в минутах' })
  .int('Длительность — целое число минут')
  .min(MIN_TASK_DURATION_MINUTES, 'Минимум 5 минут')
  .max(MAX_TASK_DURATION_MINUTES, 'Максимум 24 часа');

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  time: taskTimeSchema,
  durationMinutes: taskDurationSchema.default(DEFAULT_TASK_DURATION_MINUTES),
  isDone: z.boolean(),
  rescheduleCount: z.number().int().min(0),
  createdAt: z.number().int(),
});

export type Task = z.infer<typeof taskSchema>;

export const dayTasksSchema = z.array(taskSchema);

export const calendarBackupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  days: z.record(dateKeySchema, dayTasksSchema),
});

export type CalendarBackup = z.infer<typeof calendarBackupSchema>;

export const taskDraftSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Опишите дело')
    .max(200, 'Слишком длинное описание'),
  time: taskTimeSchema,
  durationMinutes: taskDurationSchema,
});

export type TaskDraft = z.infer<typeof taskDraftSchema>;

export const taskEditSchema = taskDraftSchema.extend({
  date: dateKeySchema.refine(
    (value) => parseDateKey(value) !== null,
    'Укажите корректную дату',
  ),
});

export type TaskEditDraft = z.infer<typeof taskEditSchema>;

export const sortTasks = (tasks: Task[]): Task[] =>
  [...tasks].sort((a, b) => {
    if (a.time !== b.time) {
      return a.time.localeCompare(b.time);
    }

    return a.createdAt - b.createdAt;
  });

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

const fromMinutes = (totalMinutes: number) => {
  const minutesInDay = 24 * 60;
  const normalized =
    ((totalMinutes % minutesInDay) + minutesInDay) % minutesInDay;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export const getTaskEndTime = (time: string, durationMinutes: number) =>
  fromMinutes(toMinutes(time) + durationMinutes);

export const getTaskStartAt = (dateKey: string, time: string) => {
  const date = parseDateKey(dateKey);

  if (!date) {
    return null;
  }

  const [hours, minutes] = time.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);

  return date;
};

export const getTaskEndAt = (dateKey: string, task: Task) => {
  const startAt = getTaskStartAt(dateKey, task.time);

  if (!startAt) {
    return null;
  }

  return new Date(startAt.getTime() + task.durationMinutes * 60_000);
};

export const formatTaskDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) {
    return `${rest} мин`;
  }

  if (rest === 0) {
    return `${hours} ч`;
  }

  return `${hours} ч ${rest} мин`;
};

export const formatTaskTimeRange = (task: Task) =>
  `${task.time}–${getTaskEndTime(task.time, task.durationMinutes)}`;
