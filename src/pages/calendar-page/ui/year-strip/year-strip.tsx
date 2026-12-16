import styles from './year-strip.module.css';

type YearStripProps = {
  years: number[];
  current: number;
  todayYear: number;
  onSelect: (year: number) => void;
};

export const YearStrip = ({
  years,
  current,
  todayYear,
  onSelect,
}: YearStripProps) => {
  return (
    <nav className={styles.strip} aria-label="Годы">
      <ol className={styles.years}>
        {years.map((year) => {
          const isActive = year === current;
          const isTodayYear = year === todayYear;

          return (
            <li key={year}>
              <button
                type="button"
                className={styles.year}
                data-active={isActive || undefined}
                data-today={(isTodayYear && !isActive) || undefined}
                aria-current={isActive ? 'date' : undefined}
                onClick={() => onSelect(year)}
              >
                {year}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
