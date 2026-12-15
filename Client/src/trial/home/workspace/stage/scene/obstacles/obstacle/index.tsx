import React from 'react';

import type { Solid } from 'arm/trial/home/workspace/context';

import { Body } from './body';
import { ObstacleProvider } from './context';

const Obstacle: React.FunctionComponent<Pick<Solid, 'id'>> = ({ id }) => {
  return (
    <ObstacleProvider id={id}>
      <Body />
    </ObstacleProvider>
  );
};

export { Obstacle };
