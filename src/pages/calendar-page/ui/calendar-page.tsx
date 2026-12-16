import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { useUnit } from 'effector-react';

import { TopBarAction } from '@/widgets/top-bar';

import {
  $daySummaries as _daySummaries,
  daySummariesRequested as _daySummariesRequested,
  monthClearRequested as _monthClearRequested,
  yearClearRequested as _yearClearRequested,
} from '@/entities/task';

import { formatDateKey, parseDateKey } from '@/shared/lib';
import { dayRoute, MONTH_DATE_PARAM } from '@/shared/router';
import { ConfirmButton } from '@/shared/ui';

import {
  formatDayLabel,
  formatMonthLabel,
  getMonthCells,
  getMonthSummaries,
  getYearCells,
  MONTH_LABELS,
} from '../lib/calendar';
import {
  $calendar as _calendar,
  $yearRange as _yearRange,
  dateOpened as _dateOpened,
  monthOpened as _monthOpened,
  nextPeriodClicked as _nextPeriodClicked,
  prevPeriodClicked as _prevPeriodClicked,
  TODAY,
  yearOpened as _yearOpened,
  zoomOutClicked as _zoomOutClicked,
} from '../model/calendar';

import { CalendarToolbar } from './calendar-toolbar/calendar-toolbar';
import { MonthGrid } from './month-grid/month-grid';
import { YearGrid } from './year-grid/year-grid';
import { YearStrip } from './year-strip/year-strip';

import styles from './calendar-page.module.css';

const today = new Date(TODAY.year, TODAY.month, TODAY.day);

export const CalendarPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [
    $calendar,
    $yearRange,
    $daySummaries,
    daySummariesRequested,
    monthClearRequested,
    yearClearRequested,
    dateOpened,
    monthOpened,
    yearOpened,
    zoomOutClicked,
    prevPeriodClicked,
    nextPeriodClicked,
  ] = useUnit([
    _calendar,
    _yearRange,
    _daySummaries,
    _daySummariesRequested,
    _monthClearRequested,
    _yearClearRequested,
    _dateOpened,
    _monthOpened,
    _yearOpened,
    _zoomOutClicked,
    _prevPeriodClicked,
    _nextPeriodClicked,
  ]);

  const dateParam = searchParams.get(MONTH_DATE_PARAM);

  useEffect(() => {
    if (!dateParam) {
      return;
    }

    const date = parseDateKey(dateParam);

    if (date) {
      dateOpened({ month: date.getMonth(), year: date.getFullYear() });
    }
  }, [dateParam, dateOpened]);

  useEffect(() => {
    const cells =
      $calendar.level === 'month'
        ? getMonthCells($calendar.year, $calendar.month)
        : getYearCells($calendar.year);

    daySummariesRequested(cells.map((cell) => formatDateKey(cell.date)));
  }, [$calendar, daySummariesRequested]);

  const clearDateParam = () => {
    if (dateParam !== null) {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.sheet}>
        {$calendar.level === 'month' ? (
          <>
            <CalendarToolbar
              title={`${MONTH_LABELS[$calendar.month]} ${$calendar.year}`}
              navLabel="Переход по месяцам"
              onPrev={() => {
                clearDateParam();
                prevPeriodClicked();
              }}
              onNext={() => {
                clearDateParam();
                nextPeriodClicked();
              }}
              prevLabel="Предыдущий месяц"
              nextLabel="Следующий месяц"
              zoomOutLabel="Год"
              zoomOutAriaLabel={`Показать все месяцы ${$calendar.year} года`}
              onZoomOut={() => {
                clearDateParam();
                zoomOutClicked();
              }}
            />

            <MonthGrid
              key={`month-${$calendar.year}-${$calendar.month}`}
              cells={getMonthCells($calendar.year, $calendar.month)}
              today={today}
              selected={today}
              labelForDate={formatDayLabel}
              summaries={$daySummaries}
              dateKeyFor={formatDateKey}
            />

            <p className={styles.caption}>Сегодня — {formatDayLabel(today)}</p>
          </>
        ) : (
          <>
            <CalendarToolbar
              title={String($calendar.year)}
              navLabel="Переход по годам"
              onPrev={() => {
                clearDateParam();
                prevPeriodClicked();
              }}
              onNext={() => {
                clearDateParam();
                nextPeriodClicked();
              }}
              prevLabel="Предыдущий год"
              nextLabel="Следующий год"
              zoomOutLabel="Сегодня"
              zoomOutAriaLabel={`Открыть сегодняшний день, ${formatDayLabel(today)}`}
              zoomOutTo={dayRoute(today)}
            />

            <YearStrip
              key={`years-${$calendar.year}`}
              years={$yearRange}
              current={$calendar.year}
              todayYear={TODAY.year}
              onSelect={(year) => {
                clearDateParam();
                yearOpened(year);
              }}
            />

            <YearGrid
              key={`months-${$calendar.year}`}
              year={$calendar.year}
              activeMonth={$calendar.year === TODAY.year ? TODAY.month : null}
              summaries={getMonthSummaries($calendar.year, $daySummaries)}
              onMonthClick={(month) => {
                clearDateParam();
                monthOpened(month);
              }}
            />
          </>
        )}
      </div>

      <TopBarAction>
        {$calendar.level === 'month' ? (
          <ConfirmButton
            label="Очистить месяц"
            title="Очистить все дела за месяц?"
            description={`Дела за ${formatMonthLabel(new Date($calendar.year, $calendar.month, 1))} будут удалены без возможности восстановления.`}
            onConfirm={() =>
              monthClearRequested({
                year: $calendar.year,
                month: $calendar.month,
              })
            }
          />
        ) : (
          <ConfirmButton
            label="Очистить год"
            title="Очистить все дела за год?"
            description={`Дела за ${$calendar.year} год будут удалены без возможности восстановления.`}
            onConfirm={() => yearClearRequested($calendar.year)}
          />
        )}
      </TopBarAction>
    </main>
  );
};
