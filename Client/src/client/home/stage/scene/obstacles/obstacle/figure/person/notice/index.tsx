import React, { useRef } from 'react';

import type { THREE } from 'arm/three';

import { BODY } from 'arm/walker';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';
import { useNotice } from 'arm/client/home/stage/scene/use-notice';

// The walker's badge sits just over its head, and goes with it as it walks.
const Notice: React.FunctionComponent = () => {
  const { box } = useObstacleContext();
  const anchor = useRef<THREE.Group>(null);

  useNotice({ anchor, id: box?.id ?? '' });

  return <group position={[0, BODY.height + 0.15, 0]} ref={anchor} />;
};

export { Notice };
