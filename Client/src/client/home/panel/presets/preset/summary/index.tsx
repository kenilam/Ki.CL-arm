import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, List, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/preset/use-preset';

// How many arms, pallets and obstacles the preset puts on the floor, a badge each.
const Summary: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { preset } = usePreset({ id });

  return preset ? (
    <List alignItems='center' autoFlow='column' gap='narrower'>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbRobot aria-hidden />
          {t('count_arm', { count: preset.stations.length })}
        </Badge>
      </ListItem>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbStack2 aria-hidden />
          {t('count_pallet', { count: preset.pallets.length })}
        </Badge>
      </ListItem>
      <ListItem>
        <Badge
          className='kicl-font-family-mono'
          size='small'
          variant='secondary'
        >
          <Tb.TbCube aria-hidden />
          {t('count_obstacle', { count: preset.obstacles.length })}
        </Badge>
      </ListItem>
    </List>
  ) : null;
};

export { Summary };
