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
export type { Tab } from './value/panel-context';
export type { Preset, Saved, Shipped } from './value/setup-context/presets';
export { AXIS_COLORS } from './axes';
export {
  DROP_TYPE,
  Geometry,
  SHAPES,
  type Shape,
  type Size,
  shapeOf,
  sized,
} from './value/shapes';
export { PANEL } from './constants';
