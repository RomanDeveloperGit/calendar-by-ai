import type { FormEvent } from 'react';
import { useState } from 'react';

import type { Task, TaskEditDraft } from '@/entities/task';
import {
  formatTaskDuration,
  formatTaskTimeRange,
  getTaskEndTime,
  MAX_TASK_DURATION_MINUTES,
  MIN_TASK_DURATION_MINUTES,
  taskEditSchema,
} from '@/entities/task';

import styles from './task-row.module.css';

type TaskRowProps = {
  dateKey: string;
  task: Task;
  onToggle: () => void;
  onSave: (draft: TaskEditDraft) => void;
};

type EditErrors = {
  title?: string;
  time?: string;
  date?: string;
  durationMinutes?: string;
};

type TaskEditFormProps = {
  dateKey: string;
  task: Task;
  onCancel: () => void;
  onSave: (draft: TaskEditDraft) => void;
};

const TaskEditForm = ({
  dateKey,
  task,
  onCancel,
  onSave,
}: TaskEditFormProps) => {
  const [title, setTitle] = useState(task.title);
  const [time, setTime] = useState(task.time);
  const [date, setDate] = useState(dateKey);
  const [durationMinutes, setDurationMinutes] = useState(
    String(task.durationMinutes),
  );
  const [errors, setErrors] = useState<EditErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = taskEditSchema.safeParse({
      title,
      time,
      date,
      durationMinutes,
    });

    if (!result.success) {
      const nextErrors: EditErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === 'title' && !nextErrors.title) {
          nextErrors.title = issue.message;
        }
        if (field === 'time' && !nextErrors.time) {
          nextErrors.time = issue.message;
        }
        if (field === 'date' && !nextErrors.date) {
          nextErrors.date = issue.message;
        }
        if (field === 'durationMinutes' && !nextErrors.durationMinutes) {
          nextErrors.durationMinutes = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSave(result.data);
  };

  return (
    <form className={styles.edit} onSubmit={handleSubmit} noValidate>
      <div className={styles.editField}>
        <label className={styles.editLabel} htmlFor={`edit-title-${task.id}`}>
          Описание
        </label>
        <input
          id={`edit-title-${task.id}`}
          className={styles.input}
          type="text"
          value={title}
          maxLength={200}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={
            errors.title ? `edit-title-error-${task.id}` : undefined
          }
          onChange={(event) => setTitle(event.target.value)}
        />
        {errors.title && (
          <p
            id={`edit-title-error-${task.id}`}
            className={styles.error}
            role="alert"
          >
            {errors.title}
          </p>
        )}
      </div>

      <div className={styles.editRow}>
        <div className={styles.editField}>
          <label className={styles.editLabel} htmlFor={`edit-date-${task.id}`}>
            День
          </label>
          <input
            id={`edit-date-${task.id}`}
            className={styles.input}
            type="date"
            value={date}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={
              errors.date ? `edit-date-error-${task.id}` : undefined
            }
            onChange={(event) => setDate(event.target.value)}
          />
          {errors.date && (
            <p
              id={`edit-date-error-${task.id}`}
              className={styles.error}
              role="alert"
            >
              {errors.date}
            </p>
          )}
        </div>

        <div className={styles.editField}>
          <label className={styles.editLabel} htmlFor={`edit-time-${task.id}`}>
            Время
          </label>
          <input
            id={`edit-time-${task.id}`}
            className={styles.input}
            type="time"
            value={time}
            aria-invalid={errors.time ? true : undefined}
            aria-describedby={
              errors.time ? `edit-time-error-${task.id}` : undefined
            }
            onChange={(event) => setTime(event.target.value)}
          />
          {errors.time && (
            <p
              id={`edit-time-error-${task.id}`}
              className={styles.error}
              role="alert"
            >
              {errors.time}
            </p>
          )}
        </div>

        <div className={styles.editField}>
          <label
            className={styles.editLabel}
            htmlFor={`edit-duration-${task.id}`}
          >
            Длительность
          </label>
          <div className={styles.duration}>
            <input
              id={`edit-duration-${task.id}`}
              className={styles.input}
              type="number"
              inputMode="numeric"
              min={MIN_TASK_DURATION_MINUTES}
              max={MAX_TASK_DURATION_MINUTES}
              step={5}
              value={durationMinutes}
              aria-invalid={errors.durationMinutes ? true : undefined}
              aria-describedby={
                errors.durationMinutes
                  ? `edit-duration-error-${task.id}`
                  : undefined
              }
              onChange={(event) => setDurationMinutes(event.target.value)}
            />
            <span className={styles.suffix} aria-hidden="true">
              мин
            </span>
          </div>
          {errors.durationMinutes && (
            <p
              id={`edit-duration-error-${task.id}`}
              className={styles.error}
              role="alert"
            >
              {errors.durationMinutes}
            </p>
          )}
        </div>
      </div>

      <div className={styles.editActions}>
        <button type="submit" className={styles.save}>
          Сохранить
        </button>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          Отмена
        </button>
      </div>
    </form>
  );
};

export const TaskRow = ({ dateKey, task, onToggle, onSave }: TaskRowProps) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <li className={styles.row} data-done={task.isDone || undefined}>
      <div className={styles.body}>
        <div className={styles.head}>
          <time
            className={styles.time}
            dateTime={task.time}
            aria-label={`С ${task.time} до ${getTaskEndTime(task.time, task.durationMinutes)}, ${formatTaskDuration(task.durationMinutes)}`}
          >
            {formatTaskTimeRange(task)}
          </time>

          {task.rescheduleCount > 0 && (
            <span
              className={styles.counter}
              aria-label={`Переносов: ${task.rescheduleCount}`}
            >
              Переносов: {task.rescheduleCount}
            </span>
          )}

          <div className={styles.headActions}>
            <button
              type="button"
              className={styles.editButton}
              data-hidden={isEditing || task.isDone || undefined}
              aria-label="Изменить"
              title="Изменить дело"
              onClick={() => setIsEditing(true)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16.6 3.9a2.4 2.4 0 0 1 3.5 3.5L7.6 19.9l-4.6 1.1 1.1-4.6L16.6 3.9Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14.5 6L18 9.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <button
              type="button"
              className={styles.status}
              data-done={task.isDone || undefined}
              aria-pressed={task.isDone}
              aria-label="Выполнено"
              title={
                task.isDone
                  ? 'Снять отметку о выполнении'
                  : 'Отметить выполненным'
              }
              onClick={() => {
                setIsEditing(false);
                onToggle();
              }}
            >
              <span className={styles.statusMark} aria-hidden="true">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 6.2L5 8.7L9.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <p className={styles.title}>{task.title}</p>
      </div>

      {isEditing && !task.isDone && (
        <TaskEditForm
          dateKey={dateKey}
          task={task}
          onCancel={() => setIsEditing(false)}
          onSave={(draft) => {
            setIsEditing(false);
            onSave(draft);
          }}
        />
      )}
    </li>
  );
};
