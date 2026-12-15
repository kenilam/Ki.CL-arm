import React, { useContext, type PropsWithChildren } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const EngineProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useValue()}>{children}</Context.Provider>;
};

const useEngineContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useEngineContext needs the EngineProvider around it.');
  }

  return context;
};

export { EngineProvider, useEngineContext };
