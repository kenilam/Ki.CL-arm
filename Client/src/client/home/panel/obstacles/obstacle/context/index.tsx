import React, { type PropsWithChildren, useContext } from 'react';

import type { Box } from 'arm/protocol';

import { Context } from './context';
import { useValue } from './use-value';

const ObstacleProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Box, 'id'>>
> = ({ children, id }) => {
  return (
    <Context.Provider value={useValue({ id })}>{children}</Context.Provider>
  );
};

const useObstacleContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useObstacleContext needs the ObstacleProvider around it.');
  }

  return context;
};

export { ObstacleProvider, useObstacleContext };
