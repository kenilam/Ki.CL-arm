import React from 'react';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { useGlow } from './use-glow';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });
  const material = useGlow(id);

  return box ? (
    <mesh
      castShadow
      material={material}
      position={[
        (box.min.x + box.max.x) / 2,
        (box.min.y + box.max.y) / 2,
        (box.min.z + box.max.z) / 2,
      ]}
      receiveShadow
    >
      <boxGeometry
        args={[
          box.max.x - box.min.x,
          box.max.y - box.min.y,
          box.max.z - box.min.z,
        ]}
      />
    </mesh>
  ) : null;
};

export { Obstacle };
