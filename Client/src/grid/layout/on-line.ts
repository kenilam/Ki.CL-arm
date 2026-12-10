import type { Point } from 'arm/protocol';

import type { Line } from './types';

/** Where a point `distance` along a line and `lateral` right of its middle is, on the floor. */
const onLine = (found: Line, distance: number, lateral = 0): Point => {
  return {
    x:
      found.origin.x +
      distance * Math.cos(found.heading) +
      lateral * Math.cos(found.heading - Math.PI / 2),
    y: found.height,
    z:
      found.origin.z +
      distance * Math.sin(found.heading) +
      lateral * Math.sin(found.heading - Math.PI / 2),
  };
};

export { onLine };
