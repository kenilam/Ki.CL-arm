import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import type { Box } from 'arm/protocol';

import { useHeld } from './use-held';

type ContextValue = ReturnType<typeof useHeld>;

const Context = createContext<ContextValue | null>(null);

const ObstacleProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Box, 'id'>>
> = ({ children, id }) => {
  const value = useHeld({ id });

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useObstacleContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useObstacleContext needs the ObstacleProvider around it.');
  }

  return context;
};

export { ObstacleProvider, useObstacleContext };
