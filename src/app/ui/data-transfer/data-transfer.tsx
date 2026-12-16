import type { ChangeEvent } from 'react';
import { useRef } from 'react';

import { useUnit } from 'effector-react';

import {
  dataExportRequested as _dataExportRequested,
  dataImportRequested as _dataImportRequested,
  exportDataFx,
  importDataFx,
} from '@/entities/task';

import { notify } from '@/shared/ui';

import { ExportIcon, ImportIcon } from './data-transfer-icon';

import styles from './data-transfer.module.css';

export const DataTransfer = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [
    dataExportRequested,
    dataImportRequested,
    isExportDataPending,
    isImportDataPending,
  ] = useUnit([
    _dataExportRequested,
    _dataImportRequested,
    exportDataFx.pending,
    importDataFx.pending,
  ]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    try {
      dataImportRequested(await file.text());
    } catch {
      notify({ kind: 'error', message: 'Не удалось прочитать файл' });
    }
  };

  return (
    <div className={styles.actions} aria-label="Импорт и экспорт данных">
      <button
        type="button"
        className={styles.button}
        disabled={isExportDataPending}
        title="Сохранить все дела в JSON-файл"
        onClick={() => dataExportRequested()}
      >
        <ExportIcon />
        <span>{isExportDataPending ? 'Экспортируем…' : 'Экспорт'}</span>
      </button>
      <button
        type="button"
        className={styles.button}
        disabled={isImportDataPending}
        title="Заменить текущие дела содержимым JSON-файла"
        onClick={() => fileInputRef.current?.click()}
      >
        <ImportIcon />
        <span>{isImportDataPending ? 'Загружаем…' : 'Импорт'}</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        className={styles.fileInput}
        accept="application/json,.json"
        aria-label="Выбрать файл с данными"
        onChange={handleFileChange}
      />
    </div>
  );
};
