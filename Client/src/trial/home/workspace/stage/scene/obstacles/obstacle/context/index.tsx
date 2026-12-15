import React, { useContext, type PropsWithChildren } from 'react';

import type { Solid } from 'arm/trial/home/workspace/context';

import { Context } from './context';
import { useSize } from './use-size';

const ObstacleProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Solid, 'id'>>
> = ({ children, id }) => {
  const value = { id, size: useSize({ id }) };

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
