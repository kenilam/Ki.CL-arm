import React, { useContext, type PropsWithChildren } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const SceneProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useValue()}>{children}</Context.Provider>;
};

const useSceneContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useSceneContext needs the SceneProvider around it.');
  }

  return context;
};

export { SceneProvider, useSceneContext };
export type { Moving } from './moving-context';
