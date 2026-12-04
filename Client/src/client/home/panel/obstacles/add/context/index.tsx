import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import { useFits } from './use-fits';

const Context = createContext<{ fits: ReturnType<typeof useFits> } | null>(
  null
);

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
