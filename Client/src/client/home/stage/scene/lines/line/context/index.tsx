import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import type { Line } from 'arm/grid/layout';

import { useFloorContext } from 'arm/client/home/context';

const Context = createContext<{ line: Line } | null>(null);

const LineProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Line, 'id'>>
> = ({ children, id }) => {
  const line = useFloorContext().lines.find((one) => {
    return one.id === id;
  });

  return line ? (
    <Context.Provider value={{ line }}>{children}</Context.Provider>
  ) : null;
};

const useLineContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useLineContext needs the LineProvider around it.');
  }

  return context;
};

export { LineProvider, useLineContext };
