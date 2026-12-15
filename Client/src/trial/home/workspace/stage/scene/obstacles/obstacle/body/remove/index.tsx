import React from 'react';

import { toAnchor } from 'arm/trial/home/workspace/stage/overlays';
import { useObstacleContext } from 'arm/trial/home/workspace/stage/scene/obstacles/obstacle/context';

/** How far above the obstacle's top the button floats, clear of its up arrow, in metres. */
const ABOVE = 0.4;

const Remove: React.FunctionComponent = () => {
  const { size } = useObstacleContext();

  return (
    <group position={[0, size[1] / 2 + ABOVE, 0]} ref={toAnchor('remove')} />
  );
};

export { Remove };
