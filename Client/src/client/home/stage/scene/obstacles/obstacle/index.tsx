import React from 'react';

import type { Box } from 'arm/protocol';

import { Body } from './body';
import { ObstacleProvider } from './context';
import { Gizmo } from './gizmo';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ObstacleProvider id={id}>
      <Body />
      <Gizmo />
    </ObstacleProvider>
  );
};

export { Obstacle };
