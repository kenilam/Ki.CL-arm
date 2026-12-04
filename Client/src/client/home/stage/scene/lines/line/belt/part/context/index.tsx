import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import type { Part } from 'arm/client/home/stage/scene/lines/line/belt/parts';

type Value = Part & { turn: number };

const Context = createContext<Value | null>(null);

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
