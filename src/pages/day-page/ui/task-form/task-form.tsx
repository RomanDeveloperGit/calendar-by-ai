import type { FormEvent, MouseEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import {
  DEFAULT_TASK_DURATION_MINUTES,
  MAX_TASK_DURATION_MINUTES,
  MIN_TASK_DURATION_MINUTES,
  type TaskDraft,
  taskDraftSchema,
} from '@/entities/task';

import { DEFAULT_TASK_TIME } from '../../lib/day';

import styles from './task-form.module.css';

type TaskFormProps = {
  onSubmit: (draft: TaskDraft) => void;
};

type FormErrors = {
  title?: string;
  time?: string;
  durationMinutes?: string;
};

const initialDuration = String(DEFAULT_TASK_DURATION_MINUTES);

export const TaskForm = ({ onSubmit }: TaskFormProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState(DEFAULT_TASK_TIME);
  const [durationMinutes, setDurationMinutes] = useState(initialDuration);
  const [errors, setErrors] = useState<FormErrors>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  const closeForm = () => {
    setIsOpen(false);
    setErrors({});
    setTitle('');
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      closeForm();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = taskDraftSchema.safeParse({
      title,
      time,
      durationMinutes,
    });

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
        if (field === 'durationMinutes' && !nextErrors.durationMinutes) {
          nextErrors.durationMinutes = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit(result.data);
    setTitle('');
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-label="Добавить дело"
        title="Добавить дело"
        onClick={() => setIsOpen(true)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 3.5V12.5M3.5 8H12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        onClick={handleBackdropClick}
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              Новое дело
            </h2>
            <p className={styles.subtitle}>
              Заполните описание, время и длительность.
            </p>
          </div>

          <div className={styles.fields}>
            <div className={`${styles.field} ${styles.titleField}`}>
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
                autoFocus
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

            <div className={styles.field}>
              <label className={styles.label} htmlFor="task-duration">
                Длительность
              </label>
              <div className={styles.duration}>
                <input
                  id="task-duration"
                  className={styles.input}
                  type="number"
                  inputMode="numeric"
                  min={MIN_TASK_DURATION_MINUTES}
                  max={MAX_TASK_DURATION_MINUTES}
                  step={5}
                  value={durationMinutes}
                  aria-invalid={errors.durationMinutes ? true : undefined}
                  aria-describedby={
                    errors.durationMinutes ? 'task-duration-error' : undefined
                  }
                  onChange={(event) => setDurationMinutes(event.target.value)}
                />
                <span className={styles.suffix} aria-hidden="true">
                  мин
                </span>
              </div>
              {errors.durationMinutes && (
                <p
                  id="task-duration-error"
                  className={styles.error}
                  role="alert"
                >
                  {errors.durationMinutes}
                </p>
              )}
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={closeForm}>
              Отмена
            </button>
            <button type="submit" className={styles.submit}>
              Добавить
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
};
