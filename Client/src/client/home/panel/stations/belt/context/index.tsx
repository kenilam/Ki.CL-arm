import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const BeltProvider: React.FunctionComponent<
  PropsWithChildren<{ id: string }>
> = ({ children, id }) => {
  return (
    <Context.Provider value={useValue({ id })}>{children}</Context.Provider>
  );
};

const useBeltContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useBeltContext needs the BeltProvider around it.');
  }

  return context;
};

export { BeltProvider, useBeltContext };
