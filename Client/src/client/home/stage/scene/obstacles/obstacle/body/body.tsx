import React, { type PropsWithChildren } from 'react';

import { shapeOf } from 'arm/client/home/shapes';

import { useBodyContext } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

import { Box } from './box';
import { Cone } from './cone';

const GEOMETRIES = { block: Box, post: Box, cone: Cone, wall: Box };

const Body: React.FunctionComponent<PropsWithChildren> = ({ children }) => {
  const { box, depthWrite, handlers, material, mesh, renderOrder } =
    useBodyContext();

  if (!box) {
    return null;
  }

  const Geometry = GEOMETRIES[shapeOf(box)];

  return (
    <mesh
      {...handlers}
      castShadow
      material={material}
      material-depthWrite={depthWrite}
      receiveShadow
      ref={mesh}
      renderOrder={renderOrder}
    >
      <Geometry />
      {children}
    </mesh>
  );
};

export { Body };
