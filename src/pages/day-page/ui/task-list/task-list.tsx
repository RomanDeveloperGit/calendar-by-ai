import type { Task, TaskEditDraft } from '@/entities/task';

import { buildTimeline, formatHourLabel } from '../../lib/day';
import { TaskRow } from '../task-row/task-row';

import styles from './task-list.module.css';

type TaskListProps = {
  dateKey: string;
  tasks: Task[];
  onToggle: (taskId: string) => void;
  onSave: (taskId: string, draft: TaskEditDraft) => void;
};

export const TaskList = ({
  dateKey,
  tasks,
  onToggle,
  onSave,
}: TaskListProps) => {
  if (tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>На этот день дел пока нет</p>
        <p className={styles.emptyText}>
          Добавьте первое дело выше — оно сразу появится в расписании.
        </p>
      </div>
    );
  }

  const timeline = buildTimeline(tasks);

  return (
    <ol className={styles.timeline} aria-label="Расписание по часам">
      {timeline.map((slot) => (
        <li
          key={slot.hour}
          className={styles.slot}
          data-empty={slot.tasks.length === 0 || undefined}
        >
          <time className={styles.hour} dateTime={formatHourLabel(slot.hour)}>
            {formatHourLabel(slot.hour)}
          </time>

          <div className={styles.slotBody}>
            {slot.tasks.length === 0 ? (
              <span className={styles.slotEmpty} aria-hidden="true" />
            ) : (
              <ol className={styles.tasks}>
                {slot.tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    dateKey={dateKey}
                    task={task}
                    onToggle={() => onToggle(task.id)}
                    onSave={(draft) => onSave(task.id, draft)}
                  />
                ))}
              </ol>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
};
