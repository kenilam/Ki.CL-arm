import React from 'react';

import { Drei } from 'arm/three';

import { Hose } from 'arm/trial/home/workspace/stage/scene/arm/hose';
import { Mounts } from 'arm/trial/home/workspace/stage/scene/arm/mounts';

import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

import { LINK, SIDE } from 'arm/trial/home/workspace/context';

const QUARTER = Math.PI / 2;

const Upper: React.FunctionComponent = () => {
  return (
    <group>
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.body}
        position-x={0.08}
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.15, 0.15, 0.35, 40]} />
      </mesh>
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.housing}
        position-x={0.27}
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.05, 32]} />
      </mesh>

      <Drei.RoundedBox
        castShadow
        receiveShadow
        args={[0.15, 0.2, LINK.upper]}
        material={MATERIAL.body}
        position={[SIDE, 0, LINK.upper / 2]}
        radius={0.045}
      />

      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.metal}
        position={[SIDE + 0.1, 0.09, LINK.upper * 0.3]}
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.038, 0.038, LINK.upper * 0.5, 20]} />
      </mesh>

      <Hose link='upper' />

      <Mounts link='upper' />
    </group>
  );
};

export { Upper };
