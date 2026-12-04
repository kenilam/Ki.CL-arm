import React from 'react';

import { Drei } from 'arm/three';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import { Hose } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/hose';
import {
  LINK,
  QUARTER,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

import { Motors } from './motors';

const Fore: React.FunctionComponent = () => {
  return (
    <group>
      <mesh
        castShadow
        material={MATERIAL.body}
        position-x={0.08}
        receiveShadow
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.13, 0.13, 0.32, 40]} />
      </mesh>
      <Drei.RoundedBox
        args={[0.26, 0.23, 0.3]}
        castShadow
        material={MATERIAL.body}
        position={[0, 0.03, -0.15]}
        radius={0.045}
        receiveShadow
      />
      <Motors />
      <mesh
        castShadow
        material={MATERIAL.body}
        position-z={LINK.fore / 2}
        receiveShadow
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.07, 0.105, LINK.fore - 0.2, 32]} />
      </mesh>
      <Hose link='fore' />
    </group>
  );
};

export { Fore };
