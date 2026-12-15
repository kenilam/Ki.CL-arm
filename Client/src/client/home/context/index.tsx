import React, { useContext, type PropsWithChildren } from 'react';

import { Context } from './context';
import { useValue } from './value';

const HomeProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return <Context.Provider value={useValue()}>{children}</Context.Provider>;
};

const useHomeContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useHomeContext needs the HomeProvider around it.');
  }

  return context;
};

export { HomeProvider, useHomeContext };
export { TABS, type Tab } from './value/use-panel';
export { HISTORY, type Readout } from './value/use-stats';
export { landings, LENGTHS, nearest } from './value/use-edits';
export { cards, type Names, named, numbers, reachable } from './value/named';
export type { From, Line, Run } from './value/use-log';
export type { Subject } from './value/use-pictures';
export type { Saved } from './value/use-setup/use-saved';
