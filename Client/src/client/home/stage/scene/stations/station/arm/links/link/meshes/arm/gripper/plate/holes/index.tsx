import React from 'react';

import { Drei } from 'arm/three';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import {
  GRIPPER,
  PLATE,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';
import {
  FACE,
  HEIGHT,
  MIDDLE,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/gripper/constants';

import { Hole } from './hole';

const HOLES = Array.from({ length: PLATE.rows * PLATE.columns }, (_, index) => {
  return [
    ((index % PLATE.columns) / (PLATE.columns - 1) - 0.5) *
      GRIPPER.width *
      0.78,
    FACE + 0.012,
    MIDDLE +
      (Math.floor(index / PLATE.columns) / (PLATE.rows - 1) - 0.5) *
        HEIGHT *
        0.7,
  ] as [number, number, number];
});

const Holes: React.FunctionComponent = () => {
  return (
    <Drei.Instances limit={HOLES.length} material={MATERIAL.housing}>
      <circleGeometry args={[0.011, 12]} />
      {HOLES.map((position) => {
        return <Hole key={position.join()} position={position} />;
      })}
    </Drei.Instances>
  );
};

export { Holes };
