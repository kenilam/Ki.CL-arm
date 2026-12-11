import React from 'react';

import type { Box } from 'arm/protocol';

import { ObstacleProvider } from './context';
import { Drawing } from './drawing';
import { Gizmo } from './gizmo';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  return (
    <ObstacleProvider id={id}>
      <Drawing />
      <Gizmo />
    </ObstacleProvider>
  );
};

export { Obstacle };
