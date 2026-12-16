import { format } from 'date-fns';
import { z } from 'zod';

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const dateKeySchema = z
  .string()
  .regex(DATE_KEY_PATTERN, 'Некорректная дата');

export const formatDateKey = (date: Date) => format(date, 'yyyy-MM-dd');

export const parseDateKey = (value: string): Date | null => {
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};
