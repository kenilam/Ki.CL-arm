import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import { useAdd } from './use-add';

const Context = createContext<ReturnType<typeof useAdd> | null>(null);

const AddProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const value = useAdd();

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useAddContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useAddContext needs the AddProvider around it.');
  }

  return context;
};

export { AddProvider, useAddContext };
