import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import { QUARTER } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

const Motor: React.FunctionComponent<{ x: number }> = ({ x }) => {
  return (
    <mesh
      castShadow
      material={MATERIAL.housing}
      position={[x, 0.03, -0.34]}
      receiveShadow
      rotation-x={QUARTER}
    >
      <cylinderGeometry args={[0.04, 0.04, 0.08, 20]} />
    </mesh>
  );
};

export { Motor };
