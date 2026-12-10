import type { Point } from 'arm/protocol';

import type { Belt } from './types';

/** How far right of a belt's middle a point in this arm's frame is. */
const acrossBelt = (found: Belt, { x, z }: Pick<Point, 'x' | 'z'>) => {
  return (
    x * Math.cos(found.heading - Math.PI / 2) +
    z * Math.sin(found.heading - Math.PI / 2) -
    found.lateral
  );
};

export { acrossBelt };
