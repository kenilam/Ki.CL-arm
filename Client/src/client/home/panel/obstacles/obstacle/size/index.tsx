import React from 'react';

import { List, ListItem } from 'design/components';

import type { Box } from 'arm/protocol';

import { shapeOf } from 'arm/client/home/context';

import { Dimension } from './dimension';

// A cone is round: its radius and height. Every other shape: its width, height and depth.
const DIMENSIONS = {
  cone: ['radius', 'height'],
  other: ['width', 'height', 'depth'],
} as const;

const FRAMES = { 2: '1fr--1fr', 3: '1fr--1fr--1fr' } as const;

// Its size, side by side; where it stands is for the anchors and dragging.
const Size: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const dimensions = DIMENSIONS[shapeOf({ id }) === 'cone' ? 'cone' : 'other'];

  return (
    <ListItem>
      <List autoFlow='column' frames={FRAMES[dimensions.length]} gap='narrow'>
        {dimensions.map((dimension) => {
          return <Dimension dimension={dimension} id={id} key={dimension} />;
        })}
      </List>
    </ListItem>
  );
};

export { Size };
