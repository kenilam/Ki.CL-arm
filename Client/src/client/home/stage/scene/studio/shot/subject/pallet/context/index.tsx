import React, {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
} from 'react';

import { pile } from 'arm/client/home/context';

// The pile its id builds for that many cases, as a pallet's slot builds it on the floor.
const usePile = ({ count, id }: { count: number; id: string }) => {
  return useMemo(() => {
    return { cases: pile.build({ id, count }) };
  }, [count, id]);
};

const Context = createContext<ReturnType<typeof usePile> | null>(null);

const PileProvider: React.FunctionComponent<
  PropsWithChildren<Parameters<typeof usePile>[0]>
> = ({ children, ...props }) => {
  return <Context.Provider value={usePile(props)}>{children}</Context.Provider>;
};

const usePileContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePileContext needs the PileProvider around it.');
  }

  return context;
};

export { PileProvider, usePileContext };
