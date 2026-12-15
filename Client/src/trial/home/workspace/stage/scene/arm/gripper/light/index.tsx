import React from 'react';

import { useStatus } from './use-status';

import { GRIPPER } from 'arm/trial/home/workspace/context';
import {
  FACE,
  TOP,
} from 'arm/trial/home/workspace/stage/scene/arm/gripper/constants';

const Light: React.FunctionComponent = () => {
  const material = useStatus();

  return (
    <mesh
      castShadow
      receiveShadow
      material={material}
      position={[GRIPPER.width / 2 - 0.04, FACE + 0.02, TOP + 0.03]}
    >
      <sphereGeometry args={[0.022, 16, 16]} />
    </mesh>
  );
};

export { Light };
