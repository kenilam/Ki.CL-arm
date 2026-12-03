import type { Point } from 'arm/protocol';

import type { Belt } from './types';

/** How far along a belt a point in this arm's frame is. */
const alongBelt = (found: Belt, { x, z }: Pick<Point, 'x' | 'z'>) => {
  return x * Math.cos(found.heading) + z * Math.sin(found.heading);
};

export { alongBelt };
