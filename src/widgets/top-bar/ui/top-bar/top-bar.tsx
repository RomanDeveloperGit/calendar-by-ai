import type { ReactNode } from 'react';
import { useState } from 'react';

import { TopBarSlotContext } from '../../model/top-bar-slot';

import styles from './top-bar.module.css';

type TopBarProps = {
  actions?: ReactNode;
  children: ReactNode;
};

export const TopBar = ({ actions, children }: TopBarProps) => {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  return (
    <TopBarSlotContext value={slot}>
      <header className={styles.bar}>
        <div className={styles.inner}>
          <div ref={setSlot} className={styles.slot} />
          <div className={styles.actions}>{actions}</div>
        </div>
      </header>

      {children}
    </TopBarSlotContext>
  );
};
