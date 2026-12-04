import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import type { Vector } from 'arm/grid/layout';

type Value = { position: Vector };

const Context = createContext<Value | null>(null);

const PalletProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const usePalletContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePalletContext needs the PalletProvider around it.');
  }

  return context;
};

export { PalletProvider, usePalletContext };
export { BOARDS } from './boards';
