import { dayTasksSchema, type Task } from '../lib/task';

export type DaySummary = {
  total: number;
  done: number;
};

const DB_NAME = 'planner';
const DB_VERSION = 1;
const DAYS_STORE = 'days';

const padMonth = (month: number) => String(month + 1).padStart(2, '0');

const parseTasks = (value: unknown): Task[] | null => {
  const result = dayTasksSchema.safeParse(value);

  return result.success ? result.data : null;
};

const requestToPromise = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error('Не удалось обратиться к локальной базе дел', {
          cause: request.error,
        }),
      );
  });

const transactionDone = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(
        new Error('Не удалось обратиться к локальной базе дел', {
          cause: tx.error,
        }),
      );
    tx.onabort = () =>
      reject(
        new Error('Не удалось обратиться к локальной базе дел', {
          cause: tx.error,
        }),
      );
  });

let dbPromise: Promise<IDBDatabase> | null = null;

const openDb = () => {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('Локальная база дел недоступна в этом браузере'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DAYS_STORE)) {
          db.createObjectStore(DAYS_STORE);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(
          new Error('Не удалось открыть локальную базу дел', {
            cause: request.error,
          }),
        );
    }).catch((error: unknown) => {
      dbPromise = null;
      throw error;
    });
  }

  return dbPromise;
};

const readDay = async (dateKey: string): Promise<Task[]> => {
  let raw: unknown;

  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readonly');
    raw = await requestToPromise(tx.objectStore(DAYS_STORE).get(dateKey));
  } catch (error) {
    throw new Error('Не удалось прочитать сохранённые дела', { cause: error });
  }

  if (raw === undefined) {
    return [];
  }

  const tasks = parseTasks(raw);

  if (tasks === null) {
    throw new Error('Сохранённые дела за этот день повреждены');
  }

  return tasks;
};

const writeDay = async (dateKey: string, tasks: Task[]): Promise<void> => {
  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readwrite');
    const done = transactionDone(tx);
    const store = tx.objectStore(DAYS_STORE);

    if (tasks.length === 0) {
      store.delete(dateKey);
    } else {
      store.put(tasks, dateKey);
    }

    await done;
  } catch (error) {
    throw new Error('Не удалось сохранить дела', { cause: error });
  }
};

const deleteRange = async (lower: string, upper: string): Promise<void> => {
  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore(DAYS_STORE).delete(IDBKeyRange.bound(lower, upper));
    await done;
  } catch (error) {
    throw new Error('Не удалось очистить дела', { cause: error });
  }
};

const clearDay = async (dateKey: string): Promise<void> => {
  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore(DAYS_STORE).delete(dateKey);
    await done;
  } catch (error) {
    throw new Error('Не удалось очистить дела', { cause: error });
  }
};

/** `month` — индекс месяца с нуля, как в `Date`. */
const clearMonth = (year: number, month: number) => {
  const prefix = `${year}-${padMonth(month)}`;

  return deleteRange(`${prefix}-01`, `${prefix}-31`);
};

const clearYear = (year: number) =>
  deleteRange(`${year}-01-01`, `${year}-12-31`);

const readSummaries = async (
  dateKeys: string[],
): Promise<Record<string, DaySummary>> => {
  if (dateKeys.length === 0) {
    return {};
  }

  let raws: unknown[];

  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readonly');
    const store = tx.objectStore(DAYS_STORE);
    raws = await Promise.all(
      dateKeys.map((dateKey) => requestToPromise(store.get(dateKey))),
    );
  } catch (error) {
    throw new Error('Не удалось прочитать сохранённые дела', { cause: error });
  }

  const summaries: Record<string, DaySummary> = {};

  dateKeys.forEach((dateKey, index) => {
    const raw = raws[index];

    if (raw === undefined) {
      return;
    }

    const tasks = parseTasks(raw);

    if (tasks === null || tasks.length === 0) {
      return;
    }

    summaries[dateKey] = {
      total: tasks.length,
      done: tasks.filter((task) => task.isDone).length,
    };
  });

  return summaries;
};

const readAll = async (): Promise<Record<string, Task[]>> => {
  let entries: [IDBValidKey, unknown][];

  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readonly');
    const store = tx.objectStore(DAYS_STORE);
    const [keys, values] = await Promise.all([
      requestToPromise(store.getAllKeys()),
      requestToPromise(store.getAll()),
    ]);
    entries = keys.map((key, index) => [key, values[index]]);
  } catch (error) {
    throw new Error('Не удалось прочитать сохранённые дела', { cause: error });
  }

  const days: Record<string, Task[]> = {};

  for (const [key, raw] of entries) {
    if (typeof key !== 'string') {
      continue;
    }

    const tasks = parseTasks(raw);

    if (tasks !== null && tasks.length > 0) {
      days[key] = tasks;
    }
  }

  return days;
};

const replaceAll = async (days: Record<string, Task[]>): Promise<number> => {
  try {
    const db = await openDb();
    const tx = db.transaction(DAYS_STORE, 'readwrite');
    const done = transactionDone(tx);
    const store = tx.objectStore(DAYS_STORE);

    store.clear();

    let total = 0;

    for (const [dateKey, tasks] of Object.entries(days)) {
      if (tasks.length === 0) {
        continue;
      }

      store.put(tasks, dateKey);
      total += tasks.length;
    }

    await done;

    return total;
  } catch (error) {
    throw new Error('Не удалось загрузить дела из файла', { cause: error });
  }
};

export const taskStorage = {
  readDay,
  writeDay,
  readSummaries,
  readAll,
  replaceAll,
  clearDay,
  clearMonth,
  clearYear,
};
