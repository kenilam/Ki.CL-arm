import React, { type PropsWithChildren, useContext } from 'react';

import { Context } from './context';
import { useValue } from './use-value';

const StationProvider: React.FunctionComponent<
  PropsWithChildren<{ arm: string }>
> = ({ arm, children }) => {
  return (
    <Context.Provider value={useValue({ arm })}>{children}</Context.Provider>
  );
};

const useStationContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useStationContext needs the StationProvider around it.');
  }

  return context;
};

export { StationProvider, useStationContext };
