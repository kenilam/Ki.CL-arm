import React from 'react';

import { Body } from 'arm/client/home/stage/scene/obstacles/obstacle/body/body';
import { BodyProvider } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

// Drawn after the rest of the scene and leaving its depth alone, so its anchors, which start inside it, show over it and still hide behind what stands in front. Transparent, since three draws the ground, transparent for its faded edge, after every solid and would paint over it.
const Selected: React.FunctionComponent = () => {
  return (
    <BodyProvider depthWrite={false} renderOrder={1} transparent>
      <Body />
    </BodyProvider>
  );
};

export { Selected };
