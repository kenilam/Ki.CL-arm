import React from 'react';

import { useHomeContext, type Saved } from 'arm/client/home/context';

import { Card } from 'arm/client/home/panel/presets/card';
import { PresetProvider } from 'arm/client/home/panel/presets/context';

import { Remove } from './remove';

const Preset: React.FunctionComponent<Pick<Saved, 'id'>> = ({ id }) => {
  const { saved } = useHomeContext();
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
