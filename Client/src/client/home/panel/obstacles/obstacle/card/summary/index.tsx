import React from 'react';

import { List, ListItem } from 'design/components';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { Preview } from './preview';

const Summary: React.FunctionComponent = () => {
  const { name } = useObstacleContext();

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto'
      gap='narrow'
    >
      <ListItem className='kicl-inline-size-xxs'>
        <Preview />
      </ListItem>
      <ListItem>{name}</ListItem>
    </List>
  );
};

export { Summary };
