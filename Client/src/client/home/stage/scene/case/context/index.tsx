import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import { useCase } from './use-case';

const Context = createContext<ReturnType<typeof useCase> | null>(null);

const CaseProvider: React.FunctionComponent<
  PropsWithChildren<Parameters<typeof useCase>[0]>
> = ({ children, ...props }) => {
  const value = useCase(props);

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useCaseContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useCaseContext needs the CaseProvider around it.');
  }

  return context;
};

export { CaseProvider, useCaseContext };
