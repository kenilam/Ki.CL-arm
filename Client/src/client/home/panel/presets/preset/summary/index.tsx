import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, List, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

// How many arms, pallets and obstacles the preset puts on the floor, a badge each.
const Summary: React.FunctionComponent<
  Pick<Preset, 'stations' | 'pallets' | 'obstacles'>
> = ({ stations, pallets, obstacles }) => {
  const { t } = useTranslation('arm');

  return (
    <List alignItems='center' autoFlow='column' gap='narrower'>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbRobot aria-hidden />
          {t('count_arm', { count: stations.length })}
        </Badge>
      </ListItem>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbStack2 aria-hidden />
          {t('count_pallet', { count: pallets.length })}
        </Badge>
      </ListItem>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbCube aria-hidden />
          {t('count_obstacle', { count: obstacles.length })}
        </Badge>
      </ListItem>
    </List>
  );
};

export { Summary };
