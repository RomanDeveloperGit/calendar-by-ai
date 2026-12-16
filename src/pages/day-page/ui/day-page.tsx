import { useEffect } from 'react';
import { Link, useParams } from 'react-router';

import { useUnit } from 'effector-react';

import { TopBarAction } from '@/widgets/top-bar';

import { dayRoute, monthRoute } from '@/shared/router';
import { ConfirmButton } from '@/shared/ui';

import {
  DEFAULT_TASK_TIME,
  formatDayTitle,
  formatMonthTitle,
  formatShortDayLabel,
  getAdjacentDateKeys,
  isTodayDateKey,
} from '../lib/day';
import {
  $day as _day,
  $movedTask as _movedTask,
  $saveError as _saveError,
  dayClearRequested as _dayClearRequested,
  pageLeft as _pageLeft,
  pageMounted as _pageMounted,
  retryClicked as _retryClicked,
  saveErrorDismissed as _saveErrorDismissed,
  taskCreated as _taskCreated,
  taskToggled as _taskToggled,
  taskUpdated as _taskUpdated,
} from '../model/day';

import { DayNavIcon } from './day-nav-icon/day-nav-icon';
import { DayTodayIcon } from './day-today-icon/day-today-icon';
import { TaskForm } from './task-form/task-form';
import { TaskList } from './task-list/task-list';

import styles from './day-page.module.css';

export const DayPage = () => {
  const { date } = useParams();
  const [
    $day,
    $saveError,
    $movedTask,
    pageMounted,
    pageLeft,
    retryClicked,
    saveErrorDismissed,
    taskCreated,
    taskToggled,
    taskUpdated,
    dayClearRequested,
  ] = useUnit([
    _day,
    _saveError,
    _movedTask,
    _pageMounted,
    _pageLeft,
    _retryClicked,
    _saveErrorDismissed,
    _taskCreated,
    _taskToggled,
    _taskUpdated,
    _dayClearRequested,
  ]);

  useEffect(() => {
    if (date) {
      pageMounted(date);
    }

    return () => pageLeft();
  }, [date, pageMounted, pageLeft]);

  if (!date) {
    return null;
  }

  const adjacent = getAdjacentDateKeys(date);
  const isToday = isTodayDateKey(date);

  return (
    <main className={styles.page}>
      <div className={styles.sheet}>
        <header className={styles.header}>
          <div className={styles.toolbar}>
            <Link
              to={monthRoute(date)}
              className={styles.monthLink}
              aria-label={`Открыть месяц: ${formatMonthTitle(date)}`}
            >
              <span aria-hidden="true">←</span>
              <span>Месяц</span>
            </Link>

            <div className={styles.toolbarActions}>
              {adjacent && (
                <nav className={styles.dayNav} aria-label="Переход по дням">
                  <Link
                    to={dayRoute(adjacent.prev)}
                    className={styles.dayNavLink}
                    aria-label={`Предыдущий день, ${formatShortDayLabel(adjacent.prev)}`}
                    title={`Предыдущий день — ${formatShortDayLabel(adjacent.prev)}`}
                  >
                    <DayNavIcon direction="prev" />
                  </Link>
                  <Link
                    to={dayRoute(adjacent.next)}
                    className={styles.dayNavLink}
                    aria-label={`Следующий день, ${formatShortDayLabel(adjacent.next)}`}
                    title={`Следующий день — ${formatShortDayLabel(adjacent.next)}`}
                  >
                    <DayNavIcon direction="next" />
                  </Link>
                </nav>
              )}
            </div>
          </div>

          <div className={styles.titleGroup}>
            <div className={styles.subtitleRow}>
              <span className={styles.subtitle}>Дела на день</span>
              {isToday && (
                <span className={styles.todayBadge}>
                  <DayTodayIcon />
                  Сегодня
                </span>
              )}
            </div>
            <h1 className={styles.title}>{formatDayTitle(date)}</h1>
          </div>
        </header>

        <TaskForm
          key={date}
          onSubmit={(draft) => taskCreated({ dateKey: date, draft })}
        />

        {$saveError && (
          <div className={styles.notice} role="alert">
            <span>{$saveError}</span>
            <button
              type="button"
              className={styles.noticeButton}
              onClick={saveErrorDismissed}
            >
              Закрыть
            </button>
          </div>
        )}

        {$movedTask && $movedTask.fromDateKey === date && (
          <div className={styles.notice} role="status">
            <span>
              Дело перенесено на{' '}
              <Link
                to={dayRoute($movedTask.toDateKey)}
                className={styles.noticeLink}
              >
                {formatDayTitle($movedTask.toDateKey)}
              </Link>
            </span>
          </div>
        )}

        {$day.status === 'pending' && (
          <p className={styles.state}>Загружаем дела…</p>
        )}

        {$day.status === 'error' && (
          <div className={styles.state} role="alert">
            <p>{$day.message}</p>
            <button
              type="button"
              className={styles.retry}
              onClick={() => retryClicked()}
            >
              Повторить
            </button>
          </div>
        )}

        {$day.status === 'success' && (
          <TaskList
            dateKey={$day.dateKey}
            tasks={$day.tasks}
            onToggle={(taskId) => taskToggled({ dateKey: date, taskId })}
            onSave={(taskId, draft) =>
              taskUpdated({ dateKey: date, taskId, draft })
            }
          />
        )}

        <p className={styles.hint}>
          Дела сохраняются в локальной базе браузера. Время по умолчанию —{' '}
          {DEFAULT_TASK_TIME}.
        </p>
      </div>

      <TopBarAction>
        {$day.status === 'success' && $day.tasks.length > 0 && (
          <ConfirmButton
            label="Очистить день"
            title="Очистить все дела?"
            description={`Дела за ${formatDayTitle(date)} будут удалены без возможности восстановления.`}
            onConfirm={() => dayClearRequested(date)}
          />
        )}
      </TopBarAction>
    </main>
  );
};
