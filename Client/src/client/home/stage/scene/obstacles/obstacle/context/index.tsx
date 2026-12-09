import React, { type PropsWithChildren, useContext } from 'react';

import type { Box } from 'arm/protocol';

import { Context } from './context';
import { useHeld } from './use-held';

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
