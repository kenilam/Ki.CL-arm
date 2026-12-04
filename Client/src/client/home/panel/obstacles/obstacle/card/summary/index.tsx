import React from 'react';

import { List, ListItem } from 'design/components';

import { shapeOf } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/context';
import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { useExtent } from './use-extent';

const Summary: React.FunctionComponent = () => {
  const { id, name } = useObstacleContext();
  const extent = useExtent();

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto'
      gap='narrow'
    >
      <ListItem>
        <Preview shape={shapeOf({ id })} size={extent} />
      </ListItem>
      <ListItem>{name}</ListItem>
    </List>
  );
};

export { Summary };
