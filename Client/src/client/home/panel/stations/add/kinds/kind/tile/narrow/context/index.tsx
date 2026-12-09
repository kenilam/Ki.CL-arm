import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useAsking } from './use-asking';

const NarrowProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useAsking()}>{children}</Context.Provider>;
};

const useNarrowContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useNarrowContext needs the NarrowProvider around it.');
  }

  return context;
};

export { NarrowProvider, useNarrowContext };
