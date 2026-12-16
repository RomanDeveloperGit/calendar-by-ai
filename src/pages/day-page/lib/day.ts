import { addDays, format, subDays } from 'date-fns';
import { ru } from 'date-fns/locale/ru';

import type { Task } from '@/entities/task';

import { formatDateKey, parseDateKey } from '@/shared/lib';

export const isTodayDateKey = (dateKey: string) =>
  dateKey === formatDateKey(new Date());

export const formatDayTitle = (dateKey: string) => {
  const date = parseDateKey(dateKey);

  return date ? format(date, 'd MMMM yyyy, EEEE', { locale: ru }) : dateKey;
};

export const formatMonthTitle = (dateKey: string) => {
  const date = parseDateKey(dateKey);

  return date ? format(date, 'LLLL yyyy', { locale: ru }) : dateKey;
};

export const formatShortDayLabel = (dateKey: string) => {
  const date = parseDateKey(dateKey);

  return date ? format(date, 'd MMM', { locale: ru }) : dateKey;
};

export const getAdjacentDateKeys = (dateKey: string) => {
  const date = parseDateKey(dateKey);

  if (!date) {
    return null;
  }

  return {
    prev: formatDateKey(subDays(date, 1)),
    next: formatDateKey(addDays(date, 1)),
  };
};

export const DEFAULT_TASK_TIME = '09:00';

export const TIMELINE_START_HOUR = 6;
export const TIMELINE_END_HOUR = 23;

export const formatHourLabel = (hour: number) =>
  `${String(hour).padStart(2, '0')}:00`;

export const getTaskHour = (time: string) => Number(time.slice(0, 2));

export type TimelineSlot = {
  hour: number;
  tasks: Task[];
};

export const buildTimeline = (tasks: Task[]): TimelineSlot[] => {
  const tasksByHour = new Map<number, Task[]>();
  let minHour = TIMELINE_START_HOUR;
  let maxHour = TIMELINE_END_HOUR;

  for (const task of tasks) {
    const hour = getTaskHour(task.time);
    minHour = Math.min(minHour, hour);
    maxHour = Math.max(maxHour, hour);

    const bucket = tasksByHour.get(hour);
    if (bucket) {
      bucket.push(task);
    } else {
      tasksByHour.set(hour, [task]);
    }
  }

  const slots: TimelineSlot[] = [];
  for (let hour = minHour; hour <= maxHour; hour += 1) {
    slots.push({ hour, tasks: tasksByHour.get(hour) ?? [] });
  }

  return slots;
};
