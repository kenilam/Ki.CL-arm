import React from 'react';

import { GRIPPER } from 'arm/client/home/stage/scene/arm/links/link/meshes/arm/constants';
import {
  FACE,
  TOP,
} from 'arm/client/home/stage/scene/arm/links/link/meshes/arm/gripper/constants';

import { useArmContext } from 'arm/client/home/stage/scene/arm/context';

const Light: React.FunctionComponent = () => {
  const { light } = useArmContext();

  return (
    <mesh
      castShadow
      material={light}
      position={[GRIPPER.width / 2 - 0.04, FACE + 0.02, TOP + 0.03]}
      receiveShadow
    >
      <sphereGeometry args={[0.022, 16, 16]} />
    </mesh>
  );
};

export { Light };
