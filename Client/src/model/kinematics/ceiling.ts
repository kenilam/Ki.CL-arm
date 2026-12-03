import type { Point } from 'arm/protocol';

import { LINK, REACH } from './constants';

/**
 * The highest the pad can reach, hand down, above a spot on the floor plan;
 * minus infinity where it can't reach at all.
 */
const ceiling = ({ x, z }: Pick<Point, 'x' | 'z'>) => {
  const radius = Math.max(Math.hypot(x, z), REACH.min);
  const reach = LINK.upper + LINK.fore - REACH.slack;

  return radius >= reach
    ? -Infinity
    : LINK.base - LINK.hand + Math.sqrt(reach ** 2 - radius ** 2);
};

export { ceiling };
