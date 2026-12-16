import { formatDateKey } from '@/shared/lib';

/**
 * Пути приложения. Используй их в Link/navigate/redirect вместо строковых литералов,
 * чтобы редиректы между страницами не расходились с конфигурацией роутера.
 */
export const ROUTES = {
  index: '/',
  calendar: '/calendar',
  day: '/day/:date',
} as const;

export type RouteKey = keyof typeof ROUTES;

export const MONTH_DATE_PARAM = 'date';

export const dayRoute = (date: Date | string) =>
  `/day/${typeof date === 'string' ? date : formatDateKey(date)}` as const;

export const monthRoute = (date: Date | string) =>
  `${ROUTES.calendar}?${MONTH_DATE_PARAM}=${typeof date === 'string' ? date : formatDateKey(date)}` as const;

export const DAY_ROUTE_PATTERN = 'day/:date';
