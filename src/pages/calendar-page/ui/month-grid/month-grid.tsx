import { Link } from 'react-router';

import type { DaySummary } from '@/entities/task';

import { dayRoute } from '@/shared/router';

import type { CalendarCell } from '../../lib/calendar';
import { isSameCalendarDay, WEEKDAY_LABELS } from '../../lib/calendar';

import styles from './month-grid.module.css';

type MonthGridProps = {
  cells: CalendarCell[];
  today: Date;
  selected?: Date;
  labelForDate: (date: Date) => string;
  summaries: Record<string, DaySummary>;
  dateKeyFor: (date: Date) => string;
};

export const MonthGrid = ({
  cells,
  today,
  selected,
  labelForDate,
  summaries,
  dateKeyFor,
}: MonthGridProps) => {
  return (
    <div className={styles.grid}>
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className={styles.weekday}>
            {label}
          </span>
        ))}
      </div>

      <ol className={styles.days}>
        {cells.map((cell) => {
          const isToday = isSameCalendarDay(cell.date, today);
          const isSelected = selected
            ? isSameCalendarDay(cell.date, selected)
            : false;
          const summary = summaries[dateKeyFor(cell.date)];
          const total = summary?.total ?? 0;
          const done = summary?.done ?? 0;
          const progress =
            total === 0
              ? undefined
              : done === total
                ? 'done'
                : done > 0
                  ? 'partial'
                  : 'none';

          return (
            <li key={cell.date.toISOString()} className={styles.cell}>
              <Link
                to={dayRoute(cell.date)}
                className={styles.day}
                data-outside={cell.isOutside || undefined}
                data-today={isToday || undefined}
                data-selected={isSelected || undefined}
                data-filled={total > 0 || undefined}
                data-progress={progress}
                aria-label={
                  total > 0
                    ? `${labelForDate(cell.date)}, дел: ${total}`
                    : labelForDate(cell.date)
                }
              >
                <span className={styles.dayNumber}>{cell.day}</span>
                {total > 0 && (
                  <span className={styles.count} aria-hidden="true">
                    {total}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
