import React from 'react';

import { useBodyContext } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

import { Box } from './box';
import { Cone } from './cone';

const GEOMETRIES = { block: Box, post: Box, cone: Cone, wall: Box };

const Body: React.FunctionComponent = () => {
  const {
    box,
    depthWrite,
    handlers,
    material,
    mesh,
    renderOrder,
    transparent,
  } = useBodyContext();

  if (!box) {
    return null;
  }

  const Geometry = GEOMETRIES[box.shape];

  return (
    <mesh
      {...handlers}
      castShadow
      material={material}
      material-depthWrite={depthWrite}
      material-transparent={transparent}
      receiveShadow
      ref={mesh}
      renderOrder={renderOrder}
      userData={{ selection: box.id }}
    >
      <Geometry />
    </mesh>
  );
};

export { Body };
