import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from 'date-fns';
import { ru } from 'date-fns/locale/ru';

import type { DaySummary } from '@/entities/task';

export const WEEKDAY_LABELS = [
  'Пн',
  'Вт',
  'Ср',
  'Чт',
  'Пт',
  'Сб',
  'Вс',
] as const;

export const MONTH_LABELS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
] as const;

export const MONTH_SHORT_LABELS = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
] as const;

export type CalendarCell = {
  date: Date;
  day: number;
  isOutside: boolean;
};

const WEEK_STARTS_ON = 1 as const;

export const getMonthCells = (year: number, month: number): CalendarCell[] => {
  const monthStart = startOfMonth(new Date(year, month, 1));
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: WEEK_STARTS_ON });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: WEEK_STARTS_ON });

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => ({
    date,
    day: date.getDate(),
    isOutside: !isSameMonth(date, monthStart),
  }));
};

export const getYearCells = (year: number): CalendarCell[] => {
  const yearStart = startOfYear(new Date(year, 0, 1));
  const yearEnd = endOfYear(yearStart);

  return eachDayOfInterval({ start: yearStart, end: yearEnd }).map((date) => ({
    date,
    day: date.getDate(),
    isOutside: false,
  }));
};

export const getMonthSummaries = (
  year: number,
  summaries: Record<string, DaySummary>,
): Record<number, DaySummary> => {
  const prefix = `${year}-`;
  const totals: Record<number, DaySummary> = {};

  for (const [dateKey, summary] of Object.entries(summaries)) {
    if (!dateKey.startsWith(prefix)) {
      continue;
    }

    const month = Number(dateKey.slice(5, 7)) - 1;
    const current = totals[month] ?? { total: 0, done: 0 };

    totals[month] = {
      total: current.total + summary.total,
      done: current.done + summary.done,
    };
  }

  return totals;
};

export const isSameCalendarDay = (a: Date, b: Date) => isSameDay(a, b);

export const formatDayLabel = (date: Date) =>
  format(date, 'd MMMM yyyy', { locale: ru });

export const formatMonthLabel = (date: Date) =>
  format(date, 'LLLL yyyy', { locale: ru });
