import React from 'react';

import { CardDescription } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/preset/use-preset';

// How many arms, pallets and obstacles the preset puts on the floor.
const Summary: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { preset } = usePreset({ id });

  return preset ? (
    <CardDescription className='kicl-font-family-mono' is='span'>
      {t('preset_summary', {
        arms: preset.stations.length,
        pallets: preset.pallets.length,
        obstacles: preset.obstacles.length,
      })}
    </CardDescription>
  ) : null;
};

export { Summary };
