import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import { useFloorContext } from 'arm/client/home/context';

type Station = ReturnType<typeof useFloorContext>['stations'][number];

const Context = createContext<{ station: Station } | null>(null);

const StationProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Station, 'arm'>>
> = ({ arm, children }) => {
  const station = useFloorContext().stations.find((one) => {
    return one.arm === arm;
  });

  return station ? (
    <Context.Provider value={{ station }}>{children}</Context.Provider>
  ) : null;
};

const useStationContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useStationContext needs the StationProvider around it.');
  }

  return context;
};

export { StationProvider, useStationContext };
export { useSend } from './use-send';
export type { Station };
