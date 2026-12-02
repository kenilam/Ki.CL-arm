import React from 'react';

import { GRIPPER } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';
import {
  FACE,
  TOP,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/gripper/constants';

import { useStatus } from './use-status';

// Red while the arm has stopped with no way on, green while it holds a case.
const Light: React.FunctionComponent = () => {
  const material = useStatus();

  return (
    <mesh
      castShadow
      material={material}
      position={[GRIPPER.width / 2 - 0.04, FACE + 0.02, TOP + 0.03]}
      receiveShadow
    >
      <sphereGeometry args={[0.022, 16, 16]} />
    </mesh>
  );
};

export { Light };
