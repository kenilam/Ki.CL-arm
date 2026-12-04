import React from 'react';

import type { Box } from 'arm/protocol';

import { Card } from './card';
import { ObstacleProvider } from './context';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ObstacleProvider id={id}>
      <Card />
    </ObstacleProvider>
  );
};

export { Obstacle };
