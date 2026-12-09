import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const PalletProvider: React.FunctionComponent<
  PropsWithChildren<{ id: string }>
> = ({ children, id }) => {
  return (
    <Context.Provider value={useValue({ id })}>{children}</Context.Provider>
  );
};

const usePalletContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePalletContext needs the PalletProvider around it.');
  }

  return context;
};

export { PalletProvider, usePalletContext };
