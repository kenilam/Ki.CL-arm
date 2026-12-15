import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

const ArmProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useArmContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useArmContext needs the ArmProvider around it.');
  }

  return context;
};

export { ArmProvider, useArmContext };
