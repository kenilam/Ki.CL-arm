import React, {
  createContext,
  type PropsWithChildren,
  useContext,
} from 'react';

import { useTranslation } from 'design/hooks';

import { index } from 'arm/grid/hex';

import { cards, reachable, useHomeContext } from 'arm/client/home/context';

// Named by its place among the cards. Its own pallets are those on its cell's slots, which turn with it (D106).
const useValue = ({ arm }: { arm: string }) => {
  const { t } = useTranslation('arm');
  const home = useHomeContext();
  const { structure, targets } = home;
  const shown = cards(home);
  const number =
    shown.findIndex((one) => {
      return one.arm === arm;
    }) + 1;
  const { hex } = shown[number - 1];
  const key = index(hex);

  return {
    arm,
    hex,
    name: t('station_name', { number }),
    leaving: structure.leaving.cells.has(key),
    own: targets.filter(({ at }) => {
      return index(at.parent) === key;
    }),
    pallets: reachable({ hex, targets }),
  };
};

const Context = createContext<ReturnType<typeof useValue> | null>(null);

const StationProvider: React.FunctionComponent<
  PropsWithChildren<{ arm: string }>
> = ({ arm, children }) => {
  return (
    <Context.Provider value={useValue({ arm })}>{children}</Context.Provider>
  );
};

const useStationContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('useStationContext needs the StationProvider around it.');
  }

  return context;
};

export { StationProvider, useStationContext };
