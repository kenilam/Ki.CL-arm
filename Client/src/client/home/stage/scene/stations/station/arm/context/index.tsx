import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import { useEase } from './use-ease';

const Context = createContext<ReturnType<typeof useEase> | null>(null);

const ArmProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const value = useEase();

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useArmContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useArmContext needs the ArmProvider around it.');
  }

  return context;
};

export { ArmProvider, useArmContext };
