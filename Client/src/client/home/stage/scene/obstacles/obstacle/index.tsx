import React from 'react';

import type { Box } from 'arm/protocol';

import { useFloorContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/context';

import { useDrag } from './use-drag';
import { useGlow } from './use-glow';
import { usePlace } from './use-place';

const Obstacle: React.FunctionComponent<Pick<Box, 'id'>> = ({ id }) => {
  const { obstacles, select } = useFloorContext();
  const box = obstacles.find((one) => {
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
      onClick={(event) => {
        event.stopPropagation();

        // A press that dragged it isn't a click on it.
        if (event.delta <= DRAG) {
          select(id);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerOut={() => {
        document.body.style.cursor = dragRef.current?.held ? 'grabbing' : '';
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = dragRef.current?.held
          ? 'grabbing'
          : 'grab';
      }}
      onPointerUp={onPointerUp}
      receiveShadow
      ref={mesh}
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
