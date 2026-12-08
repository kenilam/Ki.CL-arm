import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import type { Fiber } from 'arm/three';

import { useBody } from './use-body';

type Props = Pick<Fiber.ThreeElements['mesh'], 'renderOrder'> & {
  depthWrite: boolean;
  transparent: boolean;
};

const Context = createContext<(ReturnType<typeof useBody> & Props) | null>(
  null
);

const BodyProvider: React.FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  ...props
}) => {
  const value = { ...useBody(), ...props };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useBodyContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useBodyContext needs the BodyProvider around it.');
  }

  return context;
};

export { BodyProvider, useBodyContext };
