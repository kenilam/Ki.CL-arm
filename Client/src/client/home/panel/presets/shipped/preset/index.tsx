import React from 'react';

import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type { Shipped } from 'arm/client/home/context/setup-context/presets';

import { Card, PresetProvider } from 'arm/client/home/panel/presets/context';

const Preset: React.FunctionComponent<{ id: Shipped }> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { presets } = useFloorContext();
  const preset = presets.find((one) => {
    return one.id === id;
  });

  return preset ? (
    <PresetProvider name={t('preset', { context: id })} preset={preset}>
      <Card />
    </PresetProvider>
  ) : null;
};

export { Preset };
