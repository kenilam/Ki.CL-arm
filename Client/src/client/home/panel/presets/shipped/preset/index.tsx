import React from 'react';

import { useTranslation } from 'design/hooks';

import { PRESETS, type Shipped } from 'arm/client/home/context';

import { Card } from 'arm/client/home/panel/presets/card';
import { PresetProvider } from 'arm/client/home/panel/presets/context';

const Preset: React.FunctionComponent<{ id: Shipped }> = ({ id }) => {
  const { t } = useTranslation('arm');
  const preset = PRESETS.find((one) => {
    return one.id === id;
  });

  return preset ? (
    <PresetProvider name={t('preset', { context: id })} preset={preset}>
      <Card />
    </PresetProvider>
  ) : null;
};

export { Preset };
