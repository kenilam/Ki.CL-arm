import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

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
