import React, { type PropsWithChildren, useContext } from 'react';

import type { Shape } from 'arm/client/home/shapes';

import { Context } from './context';
import { useShape } from './use-shape';

const ShapeProvider: React.FunctionComponent<
  PropsWithChildren<{ name: Shape }>
> = ({ children, name }) => {
  const value = useShape({ name });

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useShapeContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useShapeContext needs the ShapeProvider around it.');
  }

  return context;
};

export { ShapeProvider, useShapeContext };
