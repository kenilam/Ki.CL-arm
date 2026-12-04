import React from 'react';

import type { Shape } from './constants';

// A shape at a size, standing on its own centre: a cone round, as wide as its width, which is always its depth too; every other shape a box.
const Geometry: React.FunctionComponent<{
  shape: Shape;
  size: [number, number, number];
}> = ({ shape, size: [w, h, d] }) => {
  return shape === 'cone' ? (
    <coneGeometry args={[w / 2, h, 32]} />
  ) : (
    <boxGeometry args={[w, h, d]} />
  );
};

export { Geometry };
