import React from 'react';

import { List, ListItem } from 'design/components';

import { shapeOf } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

import { Dimension } from './dimension';

// A cone is round: its radius and height. Every other shape: its width, height and depth.
const DIMENSIONS = {
  cone: ['radius', 'height'],
  other: ['width', 'height', 'depth'],
} as const;

// Its size, side by side; where it stands is for the anchors and dragging.
const Size: React.FunctionComponent = () => {
  const { id } = useObstacleContext();
  const dimensions = DIMENSIONS[shapeOf({ id }) === 'cone' ? 'cone' : 'other'];

  return (
    <ListItem>
      <List autoFlow='column' gap='narrower' justifyContent='start'>
        {dimensions.map((dimension) => {
          return <Dimension dimension={dimension} key={dimension} />;
        })}
      </List>
    </ListItem>
  );
};

export { Size };
