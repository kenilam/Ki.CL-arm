import React, { type PropsWithChildren, useContext } from 'react';

import type { Line } from 'arm/grid/layout';

import { useHomeContext } from 'arm/client/home/context';

import { Context } from './context';

const LineProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Line, 'id'>>
> = ({ children, id }) => {
  const line = useHomeContext().lines.find((one) => {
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
