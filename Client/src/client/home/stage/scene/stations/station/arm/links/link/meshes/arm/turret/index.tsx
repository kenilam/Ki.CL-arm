import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import {
  LINK,
  QUARTER,
  YAW,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

const Turret: React.FunctionComponent = () => {
  return (
    <group position-y={-YAW}>
      <mesh castShadow material={MATERIAL.body} position-y={0.36} receiveShadow>
        <cylinderGeometry args={[0.28, 0.32, 0.2, 40]} />
      </mesh>
      <mesh
        castShadow
        material={MATERIAL.body}
        position={[-0.02, (0.46 + LINK.base) / 2, -0.05]}
        receiveShadow
      >
        <boxGeometry args={[0.36, LINK.base - 0.46, 0.4]} />
      </mesh>
      <mesh
        castShadow
        material={MATERIAL.housing}
        position={[0, 0.4, -0.34]}
        receiveShadow
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.2, 24]} />
      </mesh>
    </group>
  );
};

export { Turret };
