import React from 'react';

import { MATERIAL } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/materials';

import { QUARTER } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

const Wrist: React.FunctionComponent = () => {
  return (
    <mesh
      castShadow
      material={MATERIAL.body}
      receiveShadow
      rotation-z={QUARTER}
    >
      <cylinderGeometry args={[0.085, 0.085, 0.2, 32]} />
    </mesh>
  );
};

export { Wrist };
