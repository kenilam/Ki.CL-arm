import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useFigure } from './use-figure';

const FigureProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const value = useFigure();

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useFigureContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useFigureContext needs the FigureProvider around it.');
  }

  return context;
};

export { FigureProvider, useFigureContext };
