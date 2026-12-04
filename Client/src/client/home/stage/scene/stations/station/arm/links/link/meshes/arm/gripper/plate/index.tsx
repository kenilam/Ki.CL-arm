import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import { GRIPPER } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';
import {
  FACE,
  HEIGHT,
  MIDDLE,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/gripper/constants';

import { Holes } from './holes';

const Plate: React.FunctionComponent = () => {
  return (
    <>
      <mesh
        castShadow
        material={MATERIAL.plate}
        position={[0, FACE + 0.005, MIDDLE]}
        receiveShadow
      >
        <boxGeometry args={[GRIPPER.width * 0.88, 0.01, HEIGHT * 0.86]} />
      </mesh>
      <Holes />
    </>
  );
};

export { Plate };
