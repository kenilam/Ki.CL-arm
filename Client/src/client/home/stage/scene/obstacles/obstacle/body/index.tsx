import React from 'react';

import { Drei } from 'arm/three';

import { Geometry, shapeOf, useFloorContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/context';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { onAnchor } from './on-anchor';
import { useDrag } from './use-drag';
import { useGlow } from './use-glow';
import { usePlace } from './use-place';

const Body: React.FunctionComponent = () => {
  const { select, selected } = useFloorContext();
  const { box, dragRef } = useObstacleContext();
  const material = useGlow(box?.id ?? '');
  const { onPointerDown, onPointerMove, onPointerUp } = useDrag();
  const mesh = usePlace();

  return box ? (
    <mesh
      castShadow
      material={material}
      // The selected obstacle is drawn after the rest of the scene and leaves its depth alone, so its anchors, which start inside it, show over it and still hide behind what stands in front.
      material-depthWrite={selected !== box.id}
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
      renderOrder={selected === box.id ? 1 : 0}
    >
      <Geometry
        shape={shapeOf(box)}
        size={[
          box.max.x - box.min.x,
          box.max.y - box.min.y,
          box.max.z - box.min.z,
        ]}
      />
      {selected === box.id ? (
        // The contour only, rounded at the corners; pulled toward the camera so the floor it stands on doesn't hide its bottom edge.
        <Drei.Outlines
          color='#4ac290'
          polygonOffset
          polygonOffsetFactor={-4}
          screenspace
          thickness={0.012}
        />
      ) : null}
    </mesh>
  ) : null;
};

export { Body };
