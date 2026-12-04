import React from 'react';

import { useTranslation } from 'design/hooks';

import { useHomeContext, type Shipped } from 'arm/client/home/context';

import {
  Card,
  PresetProvider,
} from 'arm/client/home/panel/context/presets/context';

const Preset: React.FunctionComponent<{ id: Shipped }> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { presets } = useHomeContext();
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
