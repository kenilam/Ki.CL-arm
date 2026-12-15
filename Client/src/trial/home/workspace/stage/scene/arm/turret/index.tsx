import React from 'react';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { LINK } from 'arm/trial/home/workspace/context';

const QUARTER = Math.PI / 2;

const Turret: React.FunctionComponent = () => {
  return (
    <group>
      <mesh castShadow receiveShadow material={MATERIAL.body} position-y={0.36}>
        <cylinderGeometry args={[0.28, 0.32, 0.2, 40]} />
      </mesh>

      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.body}
        position={[-0.02, (0.46 + LINK.base) / 2, -0.05]}
      >
        <boxGeometry args={[0.36, LINK.base - 0.46, 0.4]} />
      </mesh>

      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.housing}
        position={[0, 0.4, -0.34]}
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.2, 24]} />
      </mesh>
    </group>
  );
};

export { Turret };
