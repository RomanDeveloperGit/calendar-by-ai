import { createEvent, createStore } from 'effector';

export type CalendarView =
  | { level: 'month'; month: number; year: number }
  | { level: 'year'; year: number };

const now = new Date();

export const TODAY = {
  year: now.getFullYear(),
  month: now.getMonth(),
  day: now.getDate(),
} as const;

export const YEAR_SPAN = 3;
export const MIN_YEAR = 2000;
export const MAX_YEAR = 2100;

const clampYear = (year: number) =>
  Math.min(MAX_YEAR, Math.max(MIN_YEAR, year));

export const monthOpened = createEvent<number>();
export const dateOpened = createEvent<{ month: number; year: number }>();
export const yearOpened = createEvent<number>();
export const zoomOutClicked = createEvent();
export const prevPeriodClicked = createEvent();
export const nextPeriodClicked = createEvent();

export const $calendar = createStore<CalendarView>({
  level: 'month',
  month: TODAY.month,
  year: TODAY.year,
});

$calendar
  .on(monthOpened, (state, month) => ({
    level: 'month',
    month,
    year: state.year,
  }))
  .on(dateOpened, (_, { month, year }) => ({ level: 'month', month, year }))
  .on(yearOpened, (_, year) => ({ level: 'year', year }))
  .on(zoomOutClicked, (state) =>
    state.level === 'month' ? { level: 'year', year: state.year } : state,
  )
  .on(prevPeriodClicked, (state) =>
    state.level === 'month'
      ? {
          level: 'month',
          month: state.month === 0 ? 11 : state.month - 1,
          year: state.month === 0 ? clampYear(state.year - 1) : state.year,
        }
      : { level: 'year', year: clampYear(state.year - 1) },
  )
  .on(nextPeriodClicked, (state) =>
    state.level === 'month'
      ? {
          level: 'month',
          month: state.month === 11 ? 0 : state.month + 1,
          year: state.month === 11 ? clampYear(state.year + 1) : state.year,
        }
      : { level: 'year', year: clampYear(state.year + 1) },
  );

export const $yearRange = $calendar.map((state) =>
  Array.from(
    { length: YEAR_SPAN * 2 + 1 },
    (_, i) => state.year - YEAR_SPAN + i,
  ),
);
