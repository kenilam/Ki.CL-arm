import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/context/use-preset';

const Pallets: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const preset = usePreset({ id });

  return preset ? (
    <ListItem>
      <Badge className='kicl-font-family-mono' size='small' variant='secondary'>
        <Tb.TbStack2 aria-hidden />
        {t('count_pallet', { count: preset.pallets.length })}
      </Badge>
    </ListItem>
  ) : null;
};

export { Pallets };
