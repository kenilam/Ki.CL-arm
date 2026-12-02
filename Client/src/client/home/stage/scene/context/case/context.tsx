import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import type { Case } from 'arm/station/spec';

import type { GLOW } from 'arm/client/home/stage/scene/context/materials';

type Pose = { at: { x: number; y: number; z: number }; yaw: number };

type Value = {
  own: Case;
  pose: () => Pose | null;
  glow: () => keyof typeof GLOW;
};

const Context = createContext<Value | null>(null);

const CaseProvider: React.FunctionComponent<PropsWithChildren<Value>> = ({
  children,
  ...value
}) => {
  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useCaseContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useCaseContext needs the CaseProvider around it.');
  }

  return context;
};

export { CaseProvider, useCaseContext };
export type { Pose };
