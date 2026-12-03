import type { Point } from 'arm/protocol';

import type { Line } from './types';

/** Where a point `distance` along a line is, on the floor. */
const onLine = (found: Line, distance: number): Point => {
  return {
    x: found.origin.x + distance * Math.cos(found.heading),
    y: found.height,
    z: found.origin.z + distance * Math.sin(found.heading),
  };
};

export { onLine };
