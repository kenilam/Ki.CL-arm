import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/context';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from './on-anchor';
import { Outline } from './outline';
import { useDrag } from './use-drag';
import { useGlow } from './use-glow';
import { usePlace } from './use-place';

const Body: React.FunctionComponent = () => {
  const { select } = useFloorContext();
  const { box, dragRef } = useObstacleContext();
  const material = useGlow(box?.id ?? '');
  const { onPointerDown, onPointerMove, onPointerUp } = useDrag();
  const mesh = usePlace();

  return box ? (
    <mesh
      castShadow
      material={material}
      onClick={(event) => {
        if (onAnchor(event)) {
          return;
        }

        event.stopPropagation();

        // A press that dragged it isn't a click on it.
        if (event.delta <= DRAG) {
          select(box.id);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerOut={() => {
        document.body.style.cursor = dragRef.current?.held ? 'grabbing' : '';
      }}
      onPointerOver={(event) => {
        if (onAnchor(event)) {
          return;
        }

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
      <Outline />
    </mesh>
  ) : null;
};

export { Body };
