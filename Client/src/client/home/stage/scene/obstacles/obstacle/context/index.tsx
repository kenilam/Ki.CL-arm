import React, { type PropsWithChildren, useContext } from 'react';

import type { Box } from 'arm/protocol';

import { Context } from './context';
import { useHandlers } from './use-handlers';
import { useHeld } from './use-held';
import { useHighlight } from './use-highlight';

const ObstacleProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Box, 'id'>>
> = ({ children, id }) => {
  const held = useHeld({ id });
  const value = {
    ...held,
    handlers: useHandlers(held),
    material: useHighlight({ id }),
  };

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
