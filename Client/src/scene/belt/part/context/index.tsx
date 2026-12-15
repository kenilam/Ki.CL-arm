import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

const PartProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const usePartContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePartContext needs the PartProvider around it.');
  }

  return context;
};

export { PartProvider, usePartContext };
