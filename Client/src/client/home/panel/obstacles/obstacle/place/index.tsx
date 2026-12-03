import React from 'react';

import { List, ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { Axis } from './axis';

const AXES = ['x', 'y', 'z'] as const;

const Place: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ListItem>
      <List gap='narrow'>
        {AXES.map((axis) => {
          return <Axis axis={axis} id={id} key={axis} />;
        })}
      </List>
    </ListItem>
  );
};

export { Place };
