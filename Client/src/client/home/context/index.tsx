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
export { TABS, type Tab } from './value/panel-context';
export { landings, LENGTHS, nearest } from './value/edits-context';
export * as pile from './value/pile';
export type { Subject } from './value/pictures-context';
export {
  PRESETS,
  type Preset,
  type Saved,
  type Shipped,
} from './value/setup-context/presets';
