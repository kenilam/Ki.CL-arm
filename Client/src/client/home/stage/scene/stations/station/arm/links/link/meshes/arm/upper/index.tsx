import React from 'react';

import { Drei } from 'arm/three';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import { Hose } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/hose';
import {
  LINK,
  QUARTER,
  SIDE,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

const Upper: React.FunctionComponent = () => {
  return (
    <group>
      <mesh
        castShadow
        material={MATERIAL.body}
        position-x={0.08}
        receiveShadow
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.15, 0.15, 0.35, 40]} />
      </mesh>
      <mesh
        castShadow
        material={MATERIAL.housing}
        position-x={0.27}
        receiveShadow
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.05, 32]} />
      </mesh>
      <Drei.RoundedBox
        args={[0.15, 0.2, LINK.upper]}
        castShadow
        material={MATERIAL.body}
        position={[SIDE, 0, LINK.upper / 2]}
        radius={0.045}
        receiveShadow
      />
      <mesh
        castShadow
        material={MATERIAL.metal}
        position={[SIDE + 0.1, 0.09, LINK.upper * 0.3]}
        receiveShadow
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.038, 0.038, LINK.upper * 0.5, 20]} />
      </mesh>
      <Hose link='upper' />
    </group>
  );
};

export { Upper };
