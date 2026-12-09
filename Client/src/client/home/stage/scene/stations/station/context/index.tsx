import React, { type PropsWithChildren, useContext } from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Context, type Station } from './context';

const StationProvider: React.FunctionComponent<
  PropsWithChildren<Pick<Station, 'arm'>>
> = ({ arm, children }) => {
  const station = useHomeContext().stations.find((one) => {
    return one.arm === arm;
  });

  // The belt this station's arm sits at the end of, if any (D121).
  const end =
    station?.layout.belts.find((one) => {
      return one.end;
    })?.id ?? null;

  return station ? (
    <Context.Provider value={{ end, station }}>{children}</Context.Provider>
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
export { useQueue } from './use-queue';
export type { Station };
