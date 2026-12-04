import React from 'react';

import { shapeOf, sizeOf } from 'arm/client/home/shapes';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

const Geometry: React.FunctionComponent = () => {
  const { box } = useObstacleContext();

  if (!box) {
    return null;
  }

  const [w, h, d] = sizeOf(box);

  return shapeOf(box) === 'cone' ? (
    <coneGeometry args={[w / 2, h, 32]} />
  ) : (
    <boxGeometry args={[w, h, d]} />
  );
};

export { Geometry };
