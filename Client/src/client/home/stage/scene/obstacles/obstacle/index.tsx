import React from 'react';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { useDrag } from './use-drag';
import { useGlow } from './use-glow';
import { usePlace } from './use-place';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });
  const material = useGlow(id);
  const { dragRef, onPointerDown, onPointerMove, onPointerUp } = useDrag({
    id,
  });
  const mesh = usePlace({ id }, dragRef);

  return box ? (
    <mesh
      castShadow
      material={material}
      onPointerOut={() => {
        document.body.style.cursor = dragRef.current?.held ? 'grabbing' : '';
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = dragRef.current?.held
          ? 'grabbing'
          : 'grab';
      }}
      receiveShadow
      ref={mesh}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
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
