import React from 'react';

import { List, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

import { Obstacle } from './obstacle';

// Every obstacle on the floor, each a card; the selected one open.
const Obstacles: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { obstacles } = useFloorContext();

  return obstacles.length ? (
    <List gap='narrow'>
      {obstacles.map(({ id }) => {
        return <Obstacle id={id} key={id} />;
      })}
    </List>
  ) : (
    <Text>{t('obstacles_none')}</Text>
  );
};

export { Obstacles };
