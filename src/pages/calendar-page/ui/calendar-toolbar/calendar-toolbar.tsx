import { Link } from 'react-router';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../calendar-icon/calendar-icon';

import styles from './calendar-toolbar.module.css';

type CalendarToolbarProps = {
  title: string;
  navLabel: string;
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
  zoomOutLabel: string;
  zoomOutAriaLabel: string;
  zoomOutTo?: string;
  onZoomOut?: () => void;
};

export const CalendarToolbar = ({
  title,
  navLabel,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  zoomOutLabel,
  zoomOutAriaLabel,
  zoomOutTo,
  onZoomOut,
}: CalendarToolbarProps) => {
  const zoomOutContent = (
    <>
      <span aria-hidden="true">←</span>
      <span>{zoomOutLabel}</span>
    </>
  );

  return (
    <header className={styles.header}>
      <div className={styles.toolbar}>
        {zoomOutTo ? (
          <Link
            to={zoomOutTo}
            className={styles.zoomOut}
            aria-label={zoomOutAriaLabel}
            title={zoomOutAriaLabel}
          >
            {zoomOutContent}
          </Link>
        ) : (
          <button
            type="button"
            className={styles.zoomOut}
            onClick={onZoomOut}
            aria-label={zoomOutAriaLabel}
            title={zoomOutAriaLabel}
          >
            {zoomOutContent}
          </button>
        )}

        <nav className={styles.nav} aria-label={navLabel}>
          <button
            type="button"
            className={styles.navButton}
            onClick={onPrev}
            aria-label={prevLabel}
            title={prevLabel}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className={styles.navButton}
            onClick={onNext}
            aria-label={nextLabel}
            title={nextLabel}
          >
            <ChevronRightIcon />
          </button>
        </nav>
      </div>

      <h1 className={styles.title}>{title}</h1>
    </header>
  );
};
