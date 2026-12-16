import type { FC, ReactNode } from 'react';

import { TopBar } from '@/widgets/top-bar';

import { ToastViewport } from '@/shared/ui';

import { DataTransfer } from './data-transfer/data-transfer';
import { ErrorBoundary } from './error-boundary';

import styles from './app.module.css';

export const App: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ErrorBoundary>
      <div className={styles.layout}>
        <TopBar actions={<DataTransfer />}>
          <div className={styles.content}>{children}</div>
        </TopBar>
      </div>
      <ToastViewport />
    </ErrorBoundary>
  );
};
