import { calendarBackupSchema, type Task } from './task';

export const BACKUP_FILE_VERSION = 1 as const;

export const countTasks = (days: Record<string, Task[]>) =>
  Object.values(days).reduce((sum, tasks) => sum + tasks.length, 0);

export const buildBackupFile = (days: Record<string, Task[]>) =>
  JSON.stringify(
    {
      version: BACKUP_FILE_VERSION,
      exportedAt: new Date().toISOString(),
      days,
    },
    null,
    2,
  );

export const parseBackupFile = (raw: string) => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Файл не похож на резервную копию: это не JSON');
  }

  const result = calendarBackupSchema.safeParse(parsed);

  if (!result.success) {
    throw new Error('Файл повреждён или имеет неверный формат');
  }

  return result.data;
};

export const backupFileName = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0');

  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}-${pad(date.getMinutes())}`;

  return `planner-backup-${day}-${time}.json`;
};

export const saveBackupFile = (fileName: string, content: string) => {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
