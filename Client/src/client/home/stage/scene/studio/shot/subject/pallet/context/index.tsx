import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import type { Case } from 'arm/station/spec';

const Context = createContext<{ cases: Case[] } | null>(null);

// The cases the picture stands on its pallet.
const PileProvider: React.FunctionComponent<
  PropsWithChildren<{ cases: Case[] }>
> = ({ cases, children }) => {
  return <Context.Provider value={{ cases }}>{children}</Context.Provider>;
};

const usePileContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePileContext needs the PileProvider around it.');
  }

  return context;
};

export { PileProvider, usePileContext };
