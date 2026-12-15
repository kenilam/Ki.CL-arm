import React, { type PropsWithChildren, useContext } from 'react';

import { Context, type Value } from './context';

const VersionsProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  current,
  ref,
}) => {
  return (
    <Context.Provider value={{ current, ref }}>{children}</Context.Provider>
  );
};

const useVersionsContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useVersionsContext needs the VersionsProvider around it.');
  }

  return context;
};

export { useVersionsContext, VersionsProvider };
