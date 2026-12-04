import React from 'react';

import { useFloorContext } from 'arm/client/home/context';
import type { Saved } from 'arm/client/home/context/setup-context/presets';

import { Card, PresetProvider } from 'arm/client/home/panel/presets/context';

import { Remove } from './remove';

const Preset: React.FunctionComponent<Pick<Saved, 'id'>> = ({ id }) => {
  const { saved } = useFloorContext();
  const preset = saved.presets.find((one) => {
    return one.id === id;
  });

  return preset ? (
    <PresetProvider name={preset.name} preset={preset}>
      <Card>
        <Remove />
      </Card>
    </PresetProvider>
  ) : null;
};

export { Preset };
