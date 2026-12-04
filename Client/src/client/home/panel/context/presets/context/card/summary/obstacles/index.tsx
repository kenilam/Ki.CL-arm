import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

const Obstacles: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { preset } = usePresetContext();

  return (
    <ListItem>
      <Badge className='kicl-font-family-mono' size='small' variant='secondary'>
        <Tb.TbCube aria-hidden />
        {t('count_obstacle', { count: preset.obstacles.length })}
      </Badge>
    </ListItem>
  );
};

export { Obstacles };
