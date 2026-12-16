import { createEffect, createEvent, sample } from 'effector';

import { notify } from '@/shared/ui';

import { taskStorage } from '../api/task-storage';
import {
  backupFileName,
  buildBackupFile,
  countTasks,
  parseBackupFile,
  saveBackupFile,
} from '../lib/backup';

export type BackupImportResult = {
  days: number;
  tasks: number;
};

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

export const dataExportRequested = createEvent();
export const dataImportRequested = createEvent<string>();

export const exportDataFx = createEffect(async () => {
  const days = await taskStorage.readAll();

  saveBackupFile(backupFileName(new Date()), buildBackupFile(days));

  return {
    days: Object.keys(days).length,
    tasks: countTasks(days),
  } satisfies BackupImportResult;
});

export const importDataFx = createEffect(async (raw: string) => {
  const backup = parseBackupFile(raw);
  const tasks = await taskStorage.replaceAll(backup.days);

  return {
    days: Object.keys(backup.days).length,
    tasks,
  } satisfies BackupImportResult;
});

export const backupImported = importDataFx.doneData;

sample({
  clock: dataExportRequested,
  target: exportDataFx,
});

sample({
  clock: dataImportRequested,
  target: importDataFx,
});

sample({
  clock: exportDataFx.doneData,
  fn: ({ days, tasks }) =>
    tasks > 0
      ? {
          kind: 'success' as const,
          message: `Экспорт готов: дней — ${days}, дел — ${tasks}`,
        }
      : { kind: 'success' as const, message: 'Экспорт готов: дел пока нет' },
  target: notify,
});

sample({
  clock: exportDataFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: errorMessage(error, 'Не удалось выгрузить данные'),
  }),
  target: notify,
});

sample({
  clock: importDataFx.doneData,
  fn: ({ days, tasks }) =>
    days > 0
      ? {
          kind: 'success' as const,
          message: `Импорт завершён: дней — ${days}, дел — ${tasks}`,
        }
      : {
          kind: 'success' as const,
          message: 'Файл загружен, но дел в нём нет',
        },
  target: notify,
});

sample({
  clock: importDataFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: errorMessage(error, 'Не удалось загрузить данные'),
  }),
  target: notify,
});
