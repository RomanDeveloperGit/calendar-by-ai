import { createEffect, createEvent, createStore, sample } from 'effector';

import { notify } from '@/shared/ui';

import { type DaySummary, taskStorage } from '../api/task-storage';

import { backupImported } from './backup';

const monthKeyPrefix = (year: number, month: number) =>
  `${year}-${String(month + 1).padStart(2, '0')}`;

export const daySummariesRequested = createEvent<string[]>();
export const monthClearRequested = createEvent<{
  year: number;
  month: number;
}>();
export const yearClearRequested = createEvent<number>();

export const loadDaySummariesFx = createEffect((dateKeys: string[]) =>
  taskStorage.readSummaries(dateKeys),
);

export const clearMonthFx = createEffect(
  async (params: { year: number; month: number }) => {
    await taskStorage.clearMonth(params.year, params.month);

    return params;
  },
);

export const clearYearFx = createEffect(async (year: number) => {
  await taskStorage.clearYear(year);

  return year;
});

export const $daySummaries = createStore<Record<string, DaySummary>>({})
  .on(backupImported, () => ({}))
  .on(clearMonthFx.doneData, (state, { year, month }) => {
    const prefix = `${monthKeyPrefix(year, month)}-`;

    return Object.fromEntries(
      Object.entries(state).filter(([dateKey]) => !dateKey.startsWith(prefix)),
    );
  })
  .on(clearYearFx.doneData, (state, year) => {
    const prefix = `${year}-`;

    return Object.fromEntries(
      Object.entries(state).filter(([dateKey]) => !dateKey.startsWith(prefix)),
    );
  });

sample({
  clock: daySummariesRequested,
  target: loadDaySummariesFx,
});

sample({
  clock: monthClearRequested,
  target: clearMonthFx,
});

sample({
  clock: yearClearRequested,
  target: clearYearFx,
});

export const $summaryDateKeys = createStore<string[]>([]).on(
  daySummariesRequested,
  (_, dateKeys) => dateKeys,
);

sample({
  clock: backupImported,
  source: $summaryDateKeys,
  filter: (dateKeys) => dateKeys.length > 0,
  target: loadDaySummariesFx,
});

sample({
  clock: loadDaySummariesFx.done,
  source: $summaryDateKeys,
  filter: (dateKeys, { params }) =>
    dateKeys.length === params.length &&
    dateKeys.every((dateKey, index) => dateKey === params[index]),
  fn: (_, { result }) => result,
  target: $daySummaries,
});

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

sample({
  clock: clearMonthFx.doneData,
  fn: () => ({ kind: 'success' as const, message: 'Дела за месяц очищены' }),
  target: notify,
});

sample({
  clock: clearMonthFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: errorMessage(error, 'Не удалось очистить дела за месяц'),
  }),
  target: notify,
});

sample({
  clock: clearYearFx.doneData,
  fn: () => ({ kind: 'success' as const, message: 'Дела за год очищены' }),
  target: notify,
});

sample({
  clock: clearYearFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: errorMessage(error, 'Не удалось очистить дела за год'),
  }),
  target: notify,
});
