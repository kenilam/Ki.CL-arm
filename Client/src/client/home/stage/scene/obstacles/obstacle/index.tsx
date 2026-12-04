import React from 'react';

import type { Box } from 'arm/protocol';

import { useHomeContext } from 'arm/client/home/context';

import * as Body from './body';
import { ObstacleProvider } from './context';
import { Gizmo } from './gizmo';

const VARIANTS = { true: Body.Selected, false: Body.Plain };

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { selected } = useHomeContext();
  const Variant = VARIANTS[String(selected === id) as 'true' | 'false'];

  return (
    <ObstacleProvider id={id}>
      <Variant />
      <Gizmo />
    </ObstacleProvider>
  );
};

export { Obstacle };
