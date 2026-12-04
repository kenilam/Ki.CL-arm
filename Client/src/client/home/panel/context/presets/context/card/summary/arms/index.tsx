import React from 'react';

import * as Tb from 'react-icons/tb';

import { Badge, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

const Arms: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { preset } = usePresetContext();

  return (
    <ListItem>
      <Badge className='kicl-font-family-mono' size='small' variant='secondary'>
        <Tb.TbRobot aria-hidden />
        {t('count_arm', { count: preset.stations.length })}
      </Badge>
    </ListItem>
  );
};

export { Arms };
