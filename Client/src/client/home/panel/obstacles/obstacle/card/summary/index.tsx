import React from 'react';

import { List, ListItem } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { Preview } from './preview';

import './styles.scss';

const Summary: React.FunctionComponent = () => {
  const { name } = useObstacleContext();

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto'
      gap='narrow'
    >
      <ListItem className={`${CLASS_NAME}__summary-preview`}>
        <Preview />
      </ListItem>
      <ListItem>{name}</ListItem>
    </List>
  );
};

export { Summary };
