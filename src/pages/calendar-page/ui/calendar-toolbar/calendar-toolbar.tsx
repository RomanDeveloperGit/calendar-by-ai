import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomOutIcon,
} from '../calendar-icon/calendar-icon';

import styles from './calendar-toolbar.module.css';

type CalendarToolbarProps = {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
  onAction?: () => void;
  actionLabel?: string;
};

export const CalendarToolbar = ({
  title,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  onAction,
  actionLabel,
}: CalendarToolbarProps) => {
  return (
    <header className={styles.toolbar}>
      <button
        type="button"
        className={styles.arrow}
        onClick={onPrev}
        aria-label={prevLabel}
      >
        <ChevronLeftIcon />
      </button>

      <div className={styles.titleGroup}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.actions}>
          {onAction && actionLabel && (
            <button
              type="button"
              className={styles.action}
              onClick={onAction}
              aria-label={actionLabel}
            >
              <ZoomOutIcon />
              <span>Год</span>
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        className={styles.arrow}
        onClick={onNext}
        aria-label={nextLabel}
      >
        <ChevronRightIcon />
      </button>
    </header>
  );
};
