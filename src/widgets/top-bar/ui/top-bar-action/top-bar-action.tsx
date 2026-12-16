import type { ReactNode } from 'react';
import { useContext } from 'react';
import { createPortal } from 'react-dom';

import { TopBarSlotContext } from '../../model/top-bar-slot';

type TopBarActionProps = {
  children: ReactNode;
};

export const TopBarAction = ({ children }: TopBarActionProps) => {
  const slot = useContext(TopBarSlotContext);

  if (!slot) {
    return null;
  }

  return createPortal(children, slot);
};
