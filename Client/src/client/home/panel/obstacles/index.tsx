import React from 'react';

import { List, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

import { Add } from './add';
import { Obstacle } from './obstacle';
import { useRefocus } from './use-refocus';

// A card to add an obstacle, then every obstacle on the floor, newest first, each a card; the selected one open.
const Obstacles: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { obstacles } = useFloorContext();
  const ref = useRefocus();

  return (
    <List gap='narrow' ref={ref}>
      <Add />
      {obstacles.length ? (
        obstacles.toReversed().map(({ id }) => {
          return <Obstacle id={id} key={id} />;
        })
      ) : (
        <Text>{t('obstacles_none')}</Text>
      )}
    </List>
  );
};

export { Obstacles };
