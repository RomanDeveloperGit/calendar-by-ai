import { z } from 'zod';

import { dateKeySchema, parseDateKey } from '@/shared/lib';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const taskTimeSchema = z
  .string()
  .regex(TIME_PATTERN, 'Укажите время в формате ЧЧ:ММ');

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  time: taskTimeSchema,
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
