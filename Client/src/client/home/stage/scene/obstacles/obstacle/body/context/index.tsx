import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Props } from './context';
import { useBody } from './use-body';

const BodyProvider: React.FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  ...props
}) => {
  const value = { ...useBody(), ...props };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useBodyContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useBodyContext needs the BodyProvider around it.');
  }

  return context;
};

export { BodyProvider, useBodyContext };
