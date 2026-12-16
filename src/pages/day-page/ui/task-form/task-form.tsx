import type { FormEvent } from 'react';
import { useState } from 'react';

import { type TaskDraft, taskDraftSchema } from '@/entities/task';

import { DEFAULT_TASK_TIME } from '../../lib/day';

import styles from './task-form.module.css';

type TaskFormProps = {
  onSubmit: (draft: TaskDraft) => void;
};

type FormErrors = {
  title?: string;
  time?: string;
};

export const TaskForm = ({ onSubmit }: TaskFormProps) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState(DEFAULT_TASK_TIME);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = taskDraftSchema.safeParse({ title, time });

    if (!result.success) {
      const nextErrors: FormErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === 'title' && !nextErrors.title) {
          nextErrors.title = issue.message;
        }
        if (field === 'time' && !nextErrors.time) {
          nextErrors.time = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit(result.data);
    setTitle('');
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="task-title">
            Дело
          </label>
          <input
            id="task-title"
            className={styles.input}
            type="text"
            value={title}
            maxLength={200}
            placeholder="Что нужно сделать?"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            onChange={(event) => setTitle(event.target.value)}
          />
          {errors.title && (
            <p id="task-title-error" className={styles.error} role="alert">
              {errors.title}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="task-time">
            Время
          </label>
          <input
            id="task-time"
            className={styles.input}
            type="time"
            value={time}
            aria-invalid={errors.time ? true : undefined}
            aria-describedby={errors.time ? 'task-time-error' : undefined}
            onChange={(event) => setTime(event.target.value)}
          />
          {errors.time && (
            <p id="task-time-error" className={styles.error} role="alert">
              {errors.time}
            </p>
          )}
        </div>
      </div>

      <button type="submit" className={styles.submit}>
        Добавить
      </button>
    </form>
  );
};
