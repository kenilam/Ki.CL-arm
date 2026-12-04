import React from 'react';

import { Drei } from 'arm/three';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

const Pedestal: React.FunctionComponent = () => {
  return (
    <group>
      <Drei.RoundedBox
        args={[0.9, 0.06, 0.9]}
        castShadow
        material={MATERIAL.metal}
        position-y={0.03}
        radius={0.02}
        receiveShadow
      />
      <mesh
        castShadow
        material={MATERIAL.metal}
        position-y={0.16}
        receiveShadow
      >
        <cylinderGeometry args={[0.3, 0.34, 0.2, 40]} />
      </mesh>
    </group>
  );
};

export { Pedestal };
