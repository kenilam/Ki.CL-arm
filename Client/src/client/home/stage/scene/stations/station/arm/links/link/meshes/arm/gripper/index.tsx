import React from 'react';

import { Drei } from 'arm/three';

import { MATERIAL } from 'arm/client/home/stage/scene/materials';

import {
  GRIPPER,
  LINK,
  QUARTER,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

import { HEIGHT, MIDDLE } from './constants';
import { Light } from './light';
import { Plate } from './plate';

// A vacuum box gripper; its pad face is the arm's tool point.
const Gripper: React.FunctionComponent = () => {
  return (
    <group>
      <mesh
        castShadow
        material={MATERIAL.housing}
        position-z={0.08 + GRIPPER.flange / 2}
        receiveShadow
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.07, 0.075, GRIPPER.flange, 32]} />
      </mesh>
      <Drei.RoundedBox
        args={[GRIPPER.width, GRIPPER.depth, HEIGHT]}
        castShadow
        material={MATERIAL.housing}
        position-z={MIDDLE}
        radius={0.025}
        receiveShadow
      />
      <Plate />
      <Light />
      <mesh
        castShadow
        material={MATERIAL.hose}
        position-z={LINK.hand - GRIPPER.pad / 2}
        receiveShadow
      >
        <boxGeometry
          args={[GRIPPER.width + 0.02, GRIPPER.depth + 0.02, GRIPPER.pad]}
        />
      </mesh>
    </group>
  );
};

export { Gripper };
