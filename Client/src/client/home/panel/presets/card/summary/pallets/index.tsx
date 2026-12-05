import React from 'react';

import * as Tb from 'react-icons/tb';

import {
  Badge,
  ListItem,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

const Pallets: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { preset } = usePresetContext();
  const count = preset.pallets.length;
  const label = t('count_pallet', { count });

  return (
    <ListItem>
      <Popover inline>
        <PopoverTrigger asChild>
          <Badge
            className='kicl-font-family-mono'
            size='small'
            variant='secondary'
          >
            <Tb.TbStack2 aria-hidden />
            <span aria-hidden>{count}</span>
            <span className='kicl-hidden'>{label}</span>
          </Badge>
        </PopoverTrigger>
        <PopoverHint aria-hidden>{label}</PopoverHint>
      </Popover>
    </ListItem>
  );
};

export { Pallets };
