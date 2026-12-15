import React from 'react';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { CONVEYOR } from 'arm/trial/home/workspace/context';
import {
  BELT,
  MIDDLE,
} from 'arm/trial/home/workspace/stage/scene/conveyor/constants';

type Props = { z: number };

const Leg: React.FunctionComponent<Props> = ({ z }) => {
  return (
    <mesh
      castShadow
      receiveShadow
      material={MATERIAL.metal}
      position={[0, (CONVEYOR.height - BELT) / 2, z - MIDDLE]}
    >
      <boxGeometry args={[0.05, CONVEYOR.height - BELT, 0.05]} />
    </mesh>
  );
};

export { Leg };
