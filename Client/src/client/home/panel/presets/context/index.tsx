import React, { type PropsWithChildren, useContext } from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Context, type Props } from './context';
import { usePlaying } from './use-playing';

const PresetProvider: React.FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  preset,
  name,
}) => {
  const value = {
    ...useHomeContext(),
    preset,
    name,
    ...usePlaying(preset),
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
