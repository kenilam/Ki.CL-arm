import React from 'react';

import { List, ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { Axis } from './axis';

const AXES = ['x', 'y', 'z'] as const;

// Where it stands, the three axes side by side.
const Place: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ListItem>
      <List autoFlow='column' frames='1fr--1fr--1fr' gap='narrow'>
        {AXES.map((axis) => {
          return <Axis axis={axis} id={id} key={axis} />;
        })}
      </List>
    </ListItem>
  );
};

export { Place };
