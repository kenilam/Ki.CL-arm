import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useNames } from 'arm/client/home/names';

const useValue = ({ id }: Pick<Box, 'id'>) => {
  const { t } = useTranslation('arm');

  return { id, name: useNames(t).obstacle(id) ?? '' };
};

const Context = createContext<ReturnType<typeof useValue> | null>(null);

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
