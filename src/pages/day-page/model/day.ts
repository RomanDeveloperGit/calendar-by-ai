import { createEffect, createEvent, createStore, sample } from 'effector';

import type { Task, TaskDraft, TaskEditDraft } from '@/entities/task';
import { backupImported, sortTasks, taskStorage } from '@/entities/task';

import { notify } from '@/shared/ui';

export type DayState =
  | { status: 'pending'; dateKey: string }
  | { status: 'success'; dateKey: string; tasks: Task[] }
  | { status: 'error'; dateKey: string; message: string };

export type TaskMoved = {
  taskId: string;
  fromDateKey: string;
  toDateKey: string;
};

const toMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

const createTask = (title: string, time: string): Task => ({
  id: crypto.randomUUID(),
  title,
  time,
  isDone: false,
  rescheduleCount: 0,
  createdAt: Date.now(),
});

export const pageMounted = createEvent<string>();
export const pageLeft = createEvent();
export const retryClicked = createEvent();
export const saveErrorDismissed = createEvent();
export const taskCreated = createEvent<{ dateKey: string; draft: TaskDraft }>();
export const taskToggled = createEvent<{ dateKey: string; taskId: string }>();
export const taskUpdated = createEvent<{
  dateKey: string;
  taskId: string;
  draft: TaskEditDraft;
}>();
export const dayClearRequested = createEvent<string>();

export const loadDayFx = createEffect(async (dateKey: string) => ({
  dateKey,
  tasks: sortTasks(await taskStorage.readDay(dateKey)),
}));

export const createTaskFx = createEffect(
  async (params: { dateKey: string; draft: TaskDraft }) => {
    const tasks = await taskStorage.readDay(params.dateKey);
    const next = sortTasks([
      ...tasks,
      createTask(params.draft.title, params.draft.time),
    ]);
    await taskStorage.writeDay(params.dateKey, next);

    return { dateKey: params.dateKey, tasks: next };
  },
);

export const toggleTaskFx = createEffect(
  async (params: { dateKey: string; taskId: string }) => {
    const tasks = await taskStorage.readDay(params.dateKey);
    const next = tasks.map((task) =>
      task.id === params.taskId ? { ...task, isDone: !task.isDone } : task,
    );
    await taskStorage.writeDay(params.dateKey, next);

    return { dateKey: params.dateKey, tasks: sortTasks(next) };
  },
);

export const updateTaskFx = createEffect(
  async (params: { dateKey: string; taskId: string; draft: TaskEditDraft }) => {
    const sourceTasks = await taskStorage.readDay(params.dateKey);
    const target = sourceTasks.find((task) => task.id === params.taskId);

    if (!target || target.isDone) {
      return {
        dateKey: params.dateKey,
        tasks: sortTasks(sourceTasks),
        moved: null as TaskMoved | null,
      };
    }

    const updated: Task = {
      ...target,
      title: params.draft.title,
      time: params.draft.time,
    };

    if (params.draft.date === params.dateKey) {
      const next = sourceTasks.map((task) =>
        task.id === params.taskId ? updated : task,
      );
      await taskStorage.writeDay(params.dateKey, next);

      return {
        dateKey: params.dateKey,
        tasks: sortTasks(next),
        moved: null as TaskMoved | null,
      };
    }

    const moved: Task = {
      ...updated,
      rescheduleCount: target.rescheduleCount + 1,
    };
    const nextSource = sourceTasks.filter((task) => task.id !== params.taskId);
    const targetTasks = await taskStorage.readDay(params.draft.date);
    const nextTarget = [
      ...targetTasks.filter((task) => task.id !== params.taskId),
      moved,
    ];

    await taskStorage.writeDay(params.draft.date, nextTarget);

    try {
      await taskStorage.writeDay(params.dateKey, nextSource);
    } catch (error) {
      // Если исходный день не записался, возвращаем целевому дню прежнее состояние.
      try {
        await taskStorage.writeDay(params.draft.date, targetTasks);
      } catch (rollbackError) {
        throw new Error('Не удалось сохранить перенос дела', {
          cause: rollbackError,
        });
      }

      throw error;
    }

    return {
      dateKey: params.dateKey,
      tasks: sortTasks(nextSource),
      moved: {
        taskId: params.taskId,
        fromDateKey: params.dateKey,
        toDateKey: params.draft.date,
      } satisfies TaskMoved,
    };
  },
);

export const clearDayFx = createEffect(async (dateKey: string) => {
  await taskStorage.clearDay(dateKey);

  return { dateKey, tasks: [] as Task[] };
});

export const $day = createStore<DayState>({ status: 'pending', dateKey: '' })
  .on(pageMounted, (_, dateKey) => ({ status: 'pending', dateKey }))
  .on(retryClicked, (state) => ({
    status: 'pending',
    dateKey: state.dateKey,
  }))
  .on(loadDayFx.doneData, (_, { dateKey, tasks }) => ({
    status: 'success',
    dateKey,
    tasks,
  }))
  .on(loadDayFx.failData, (state, error) => ({
    status: 'error',
    dateKey: state.dateKey,
    message: toMessage(error, 'Не удалось загрузить дела'),
  }))
  .on(createTaskFx.doneData, (_, { dateKey, tasks }) => ({
    status: 'success',
    dateKey,
    tasks,
  }))
  .on(toggleTaskFx.doneData, (_, { dateKey, tasks }) => ({
    status: 'success',
    dateKey,
    tasks,
  }))
  .on(updateTaskFx.doneData, (_, { dateKey, tasks }) => ({
    status: 'success',
    dateKey,
    tasks,
  }))
  .on(clearDayFx.doneData, (_, { dateKey, tasks }) => ({
    status: 'success',
    dateKey,
    tasks,
  }));

export const $saveError = createStore<string | null>(null)
  .on(pageMounted, () => null)
  .on(pageLeft, () => null)
  .on(saveErrorDismissed, () => null)
  .on(createTaskFx.doneData, () => null)
  .on(toggleTaskFx.doneData, () => null)
  .on(updateTaskFx.doneData, () => null)
  .on(clearDayFx.doneData, () => null)
  .on(clearDayFx.failData, (_, error) =>
    toMessage(error, 'Не удалось очистить дела'),
  )
  .on(createTaskFx.failData, (_, error) =>
    toMessage(error, 'Не удалось сохранить дело'),
  )
  .on(toggleTaskFx.failData, (_, error) =>
    toMessage(error, 'Не удалось сохранить дело'),
  )
  .on(updateTaskFx.failData, (_, error) =>
    toMessage(error, 'Не удалось сохранить дело'),
  );

export const $movedTask = createStore<TaskMoved | null>(null)
  .on(pageMounted, () => null)
  .on(pageLeft, () => null)
  .on(clearDayFx.doneData, () => null)
  .on(updateTaskFx.doneData, (_, { moved }) => moved);

sample({
  clock: pageMounted,
  target: loadDayFx,
});

sample({
  clock: retryClicked,
  source: $day,
  filter: (state) => state.dateKey !== '',
  fn: (state) => state.dateKey,
  target: loadDayFx,
});

sample({
  clock: backupImported,
  source: $day,
  filter: (state) => state.dateKey !== '',
  fn: (state) => state.dateKey,
  target: loadDayFx,
});

sample({
  clock: taskCreated,
  target: createTaskFx,
});

sample({
  clock: taskToggled,
  target: toggleTaskFx,
});

sample({
  clock: taskUpdated,
  target: updateTaskFx,
});

sample({
  clock: dayClearRequested,
  target: clearDayFx,
});

sample({
  clock: createTaskFx.doneData,
  fn: () => ({ kind: 'success' as const, message: 'Дело добавлено' }),
  target: notify,
});

sample({
  clock: createTaskFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: toMessage(error, 'Не удалось сохранить дело'),
  }),
  target: notify,
});

sample({
  clock: toggleTaskFx.doneData,
  fn: () => ({ kind: 'success' as const, message: 'Статус дела изменён' }),
  target: notify,
});

sample({
  clock: toggleTaskFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: toMessage(error, 'Не удалось сохранить дело'),
  }),
  target: notify,
});

sample({
  clock: updateTaskFx.doneData,
  fn: ({ moved }) =>
    moved
      ? {
          kind: 'success' as const,
          message: 'Дело перенесено на другой день',
        }
      : { kind: 'success' as const, message: 'Дело обновлено' },
  target: notify,
});

sample({
  clock: updateTaskFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: toMessage(error, 'Не удалось сохранить дело'),
  }),
  target: notify,
});

sample({
  clock: clearDayFx.doneData,
  fn: () => ({ kind: 'success' as const, message: 'Дела за день очищены' }),
  target: notify,
});

sample({
  clock: clearDayFx.failData,
  fn: (error) => ({
    kind: 'error' as const,
    message: toMessage(error, 'Не удалось очистить дела'),
  }),
  target: notify,
});
