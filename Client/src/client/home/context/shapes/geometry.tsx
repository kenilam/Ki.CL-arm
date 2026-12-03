import React from 'react';

import type { Shape } from './constants';

// A shape at a size, standing on its own centre: a post a cylinder, a cone a cone, a block and a wall boxes.
const Geometry: React.FunctionComponent<{
  shape: Shape;
  size: [number, number, number];
}> = ({ shape, size: [w, h, d] }) => {
  const radius = Math.min(w, d) / 2;
  const GEOMETRIES = {
    block: <boxGeometry args={[w, h, d]} />,
    wall: <boxGeometry args={[w, h, d]} />,
    post: <cylinderGeometry args={[radius, radius, h, 24]} />,
    cone: <coneGeometry args={[radius, h, 24]} />,
  };

  return GEOMETRIES[shape];
};

export { Geometry };
