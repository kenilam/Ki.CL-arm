import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

const BeltProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useBeltContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useBeltContext needs the BeltProvider around it.');
  }

  return context;
};

export { BeltProvider, useBeltContext };
