import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePlayingContext } from './playing-context';

type Props = { preset: Preset; name: string };

// The card's preset stands in for the floor's, the one its address names.
type ContextValue = Omit<ReturnType<typeof useFloorContext>, 'preset'> &
  Props &
  ReturnType<typeof usePlayingContext>;

const Context = createContext<ContextValue | null>(null);

// Each list feeds its own preset and name: the shipped ones are named in the words, the saved ones by the visitor.
const PresetProvider: React.FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  preset,
  name,
}) => {
  const value = {
    ...useFloorContext(),
    preset,
    name,
    ...usePlayingContext({ preset }),
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const usePresetContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error('usePresetContext needs the PresetProvider around it.');
  }

  return context;
};

export { PresetProvider, usePresetContext };
export { Card } from './card';
