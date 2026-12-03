import React from 'react';

import { List, ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { Dimension } from './dimension';

const DIMENSIONS = ['width', 'height', 'depth'] as const;

// Its size, the three dimensions side by side; where it stands is for the anchors and dragging.
const Size: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ListItem>
      <List autoFlow='column' frames='1fr--1fr--1fr' gap='narrow'>
        {DIMENSIONS.map((dimension) => {
          return <Dimension dimension={dimension} id={id} key={dimension} />;
        })}
      </List>
    </ListItem>
  );
};

export { Size };
