import React from 'react';

import { List, ListItem } from 'design/components';

import { shapeOf } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/preview';
import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { useSize } from './use-size';

const Summary: React.FunctionComponent = () => {
  const { id, name } = useObstacleContext();
  const size = useSize();

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto'
      gap='narrow'
    >
      <ListItem>
        <Preview shape={shapeOf({ id })} size={size} />
      </ListItem>
      <ListItem>{name}</ListItem>
    </List>
  );
};

export { Summary };
