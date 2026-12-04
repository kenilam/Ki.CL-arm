import React, {
  createContext,
  type PropsWithChildren,
  useContext,
  useId,
  useMemo,
} from 'react';

import { SHAPES, type Shape } from 'arm/client/home/context';

import { useAddContext } from 'arm/client/home/panel/context/obstacles/add/context';

const useShape = ({ name }: { name: Shape }) => {
  const { fits } = useAddContext();
  const label = useId();
  const size = useMemo(() => {
    return [...SHAPES[name]] as [number, number, number];
  }, [name]);

  return { fits: fits[name], label, name, size };
};

const Context = createContext<ReturnType<typeof useShape> | null>(null);

// What a tile's versions share: its shape, preset size, whether it fits, and the id of the name under it.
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
export { Tile } from './tile';
