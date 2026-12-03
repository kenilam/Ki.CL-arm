import React from 'react';

import { List, ListItem, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

import { Place } from './place';
import { Shapes } from './shapes';
import { Sizes } from './sizes';

const Form: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { room } = useAddContext();

  return (
    <List gap='narrow'>
      <Shapes />
      <Sizes />
      <Place />
      {room ? null : (
        <ListItem>
          <Text>{t('obstacle_no_room')}</Text>
        </ListItem>
      )}
    </List>
  );
};

export { Form };
