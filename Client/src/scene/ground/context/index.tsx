import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

const GroundProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useGroundContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useGroundContext needs the GroundProvider around it.');
  }

  return context;
};

export { GroundProvider, useGroundContext };
