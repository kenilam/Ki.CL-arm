import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

import {
  useHomeContext,
  type Preset,
  type Saved,
} from 'arm/client/home/context';

import { usePlayingContext } from './playing-context';

type Props = Pick<Saved, 'name'> & { preset: Preset };

// The card's preset stands in for the floor's, the one its address names.
type ContextValue = Omit<ReturnType<typeof useHomeContext>, 'preset'> &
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
    ...useHomeContext(),
    preset,
    name,
    ...usePlayingContext(preset),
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
