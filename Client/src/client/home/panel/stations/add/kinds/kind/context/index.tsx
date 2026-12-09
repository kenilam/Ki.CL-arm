import React, { type PropsWithChildren, useContext } from 'react';

import type { Kind } from 'arm/client/home/kinds';

import { Context } from './context';
import { useKind } from './use-kind';

const KindProvider: React.FunctionComponent<
  PropsWithChildren<{ kind: Kind }>
> = ({ children, kind }) => {
  return (
    <Context.Provider value={useKind({ kind })}>{children}</Context.Provider>
  );
};

const useKindContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useKindContext needs the KindProvider around it.');
  }

  return context;
};

export { KindProvider, useKindContext };
