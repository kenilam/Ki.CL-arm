import React from 'react';

import { Drei } from 'arm/three';

import { Body } from 'arm/client/home/stage/scene/obstacles/obstacle/body/body';
import { BodyProvider } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

// Drawn after the rest of the scene and leaving its depth alone, so its anchors, which start inside it, show over it and still hide behind what stands in front.
const Selected: React.FunctionComponent = () => {
  return (
    <BodyProvider depthWrite={false} renderOrder={1}>
      <Body>
        {/* The contour only, rounded at the corners; pulled toward the camera so the floor it stands on doesn't hide its bottom edge. */}
        <Drei.Outlines
          color='#4ac290'
          polygonOffset
          polygonOffsetFactor={-4}
          screenspace
          thickness={0.012}
        />
      </Body>
    </BodyProvider>
  );
};

export { Selected };
