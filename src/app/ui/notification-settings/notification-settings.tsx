import { useEffect, useId, useRef } from 'react';

import { useUnit } from 'effector-react';

import {
  $isSettingsDialogOpen,
  $notificationPermission,
  $notificationSettings,
  type NotificationSettingKey,
  reminderSettingsChanged,
  remindersPermissionRequested,
  settingsDialogClosed,
  settingsDialogOpened,
} from '@/entities/task';

import styles from './notification-settings.module.css';

type SettingDescriptor = {
  key: NotificationSettingKey;
  label: string;
  hint: string;
};

const START_SETTINGS: SettingDescriptor[] = [
  {
    key: 'remindStart30',
    label: 'За 30 минут до старта',
    hint: 'Мягкое напоминание, что дело скоро начнётся',
  },
  {
    key: 'remindStart10',
    label: 'За 10 минут до старта',
    hint: 'Пора переключаться на дело',
  },
  {
    key: 'remindStart',
    label: 'В момент начала',
    hint: 'Короткий сигнал, когда пора начинать',
  },
];

const END_SETTINGS: SettingDescriptor[] = [
  {
    key: 'remindEnd30',
    label: 'За 30 минут до окончания',
    hint: 'Проверить, всё ли идёт по плану',
  },
  {
    key: 'remindEnd10',
    label: 'За 10 минут до окончания',
    hint: 'Пора закругляться',
  },
  {
    key: 'remindEnd',
    label: 'В момент окончания',
    hint: 'Время вышло — можно выдохнуть',
  },
];

export const NotificationSettingsButton = () => {
  const openSettings = useUnit(settingsDialogOpened);

  return (
    <button
      type="button"
      className={styles.trigger}
      title="Настройки напоминаний"
      onClick={() => openSettings()}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 2C5.8 2 4.5 3.6 4.5 5.6V7.8L3.2 10.1C3 10.5 3.3 11 3.8 11H12.2C12.7 11 13 10.5 12.8 10.1L11.5 7.8V5.6C11.5 3.6 10.2 2 8 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M6.4 12.6C6.7 13.3 7.3 13.8 8 13.8C8.7 13.8 9.3 13.3 9.6 12.6"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span>Напоминания</span>
    </button>
  );
};

export const NotificationSettingsDialog = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [
    isOpen,
    settings,
    permission,
    closeSettings,
    toggleSetting,
    requestPermission,
  ] = useUnit([
    $isSettingsDialogOpen,
    $notificationSettings,
    $notificationPermission,
    settingsDialogClosed,
    reminderSettingsChanged,
    remindersPermissionRequested,
  ]);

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

  const renderSetting = ({ key, label, hint }: SettingDescriptor) => (
    <li key={key} className={styles.setting}>
      <div className={styles.settingText}>
        <span className={styles.settingLabel}>{label}</span>
        <span className={styles.settingHint}>{hint}</span>
      </div>
      <input
        type="checkbox"
        role="switch"
        className={styles.switch}
        checked={settings[key]}
        aria-label={label}
        onChange={() => toggleSetting(key)}
      />
    </li>
  );

  return (
    <>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => closeSettings()}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeSettings();
          }
        }}
      >
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              Напоминания
            </h2>
            <p className={styles.subtitle}>
              Тёплые сигналы о делах — пока приложение открыто в браузере.
            </p>
          </div>

          {permission === 'default' && (
            <button
              type="button"
              className={styles.permission}
              onClick={() => requestPermission()}
            >
              Разрешить уведомления браузера
            </button>
          )}

          {permission === 'denied' && (
            <p className={styles.permissionHint}>
              Браузер не даёт показывать системные уведомления — напоминания
              будут появляться внутри приложения.
            </p>
          )}

          <section className={styles.group} aria-label="Перед началом дела">
            <h3 className={styles.groupTitle}>Перед началом дела</h3>
            <ul className={styles.list}>
              {START_SETTINGS.map((setting) => renderSetting(setting))}
            </ul>
          </section>

          <section className={styles.group} aria-label="Перед окончанием дела">
            <h3 className={styles.groupTitle}>Перед окончанием дела</h3>
            <ul className={styles.list}>
              {END_SETTINGS.map((setting) => renderSetting(setting))}
            </ul>
          </section>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.done}
              autoFocus
              onClick={() => closeSettings()}
            >
              Готово
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};
