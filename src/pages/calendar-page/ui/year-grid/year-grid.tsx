import type { DaySummary } from '@/entities/task';

import { MONTH_SHORT_LABELS } from '../../lib/calendar';

import styles from './year-grid.module.css';

type YearGridProps = {
  year: number;
  activeMonth: number | null;
  summaries: Record<number, DaySummary>;
  onMonthClick: (month: number) => void;
};

export const YearGrid = ({
  year,
  activeMonth,
  summaries,
  onMonthClick,
}: YearGridProps) => {
  return (
    <ol className={styles.grid}>
      {MONTH_SHORT_LABELS.map((label, month) => {
        const isActive = activeMonth === month;
        const summary = summaries[month];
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
          <li key={label} className={styles.cell}>
            <button
              type="button"
              className={styles.month}
              data-active={isActive || undefined}
              data-filled={total > 0 || undefined}
              data-progress={progress}
              aria-label={
                total > 0
                  ? `${label} ${year}, дел: ${total}`
                  : `${label} ${year}`
              }
              aria-current={isActive ? 'date' : undefined}
              onClick={() => onMonthClick(month)}
            >
              <span className={styles.monthLabel}>{label}</span>
              {total > 0 && (
                <span className={styles.count} aria-hidden="true">
                  {total}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
};
