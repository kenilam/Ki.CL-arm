import React from 'react';

import { Drei } from 'arm/three';

import { Geometry, shapeOf } from 'arm/client/home/context';

import { useBody } from './use-body';

const Body: React.FunctionComponent = () => {
  const { box, chosen, handlers, material, mesh } = useBody();

  return box ? (
    <mesh
      {...handlers}
      castShadow
      material={material}
      // The selected obstacle is drawn after the rest of the scene and leaves its depth alone, so its anchors, which start inside it, show over it and still hide behind what stands in front.
      material-depthWrite={!chosen}
      receiveShadow
      ref={mesh}
      renderOrder={chosen ? 1 : 0}
    >
      <Geometry
        shape={shapeOf(box)}
        size={[
          box.max.x - box.min.x,
          box.max.y - box.min.y,
          box.max.z - box.min.z,
        ]}
      />
      {chosen ? (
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
