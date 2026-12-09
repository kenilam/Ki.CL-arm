import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useFits } from './use-fits';

const AddProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const fits = useFits();

  return <Context.Provider value={{ fits }}>{children}</Context.Provider>;
};

const useAddContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useAddContext needs the AddProvider around it.');
  }

  return context;
};

export { AddProvider, useAddContext };
