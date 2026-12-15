import React from 'react';

import { Drei } from 'arm/three';

import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

import { Triangle } from './triangle';

import { WAYS } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/body/arrows/ways';

const GAP = 0.06;
const LIFT = 0.01;

const Arrow: React.FunctionComponent<Pick<(typeof WAYS)[number], 'axis'>> = ({
  axis,
}) => {
  const { size } = useObstacleContext();
  const { way } = WAYS.find((each) => {
    return each.axis === axis;
  })!;

  // Up and down turn round the upright to face the viewer, so they read from any side.
  if (way.y) {
    return (
      <Drei.Billboard
        lockX
        lockZ
        position={[0, way.y * (size[1] / 2 + GAP), 0]}
      >
        <Triangle axis={axis} />
      </Drei.Billboard>
    );
  }

  return (
    <group
      position={[
        way.x * (size[0] / 2 + GAP),
        LIFT - size[1] / 2,
        way.z * (size[2] / 2 + GAP),
      ]}
    >
      <Triangle axis={axis} />
    </group>
  );
};

export { Arrow };
