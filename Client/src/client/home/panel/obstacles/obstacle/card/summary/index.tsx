import React from 'react';

import { List, ListItem } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { shapeOf } from 'arm/client/home/shapes';

import { Preview } from 'arm/client/home/panel/obstacles/preview';
import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { useSize } from './use-size';

import './styles.scss';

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
      <ListItem className={`${CLASS_NAME}__summary-preview`}>
        <Preview shape={shapeOf({ id })} size={size} />
      </ListItem>
      <ListItem>{name}</ListItem>
    </List>
  );
};

export { Summary };
