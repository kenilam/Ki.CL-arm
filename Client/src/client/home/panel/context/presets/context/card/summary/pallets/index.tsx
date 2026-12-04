import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

const Pallets: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { preset } = usePresetContext();

  return (
    <ListItem>
      <Badge className='kicl-font-family-mono' size='small' variant='secondary'>
        <Tb.TbStack2 aria-hidden />
        {t('count_pallet', { count: preset.pallets.length })}
      </Badge>
    </ListItem>
  );
};

export { Pallets };
