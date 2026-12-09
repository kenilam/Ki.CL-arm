import React, { useContext, type PropsWithChildren } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const StageProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useValue()}>{children}</Context.Provider>;
};

const useStageContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useStageContext needs the StageProvider around it.');
  }

  return context;
};

export { StageProvider, useStageContext };
export type { Stays } from './stays-context';
