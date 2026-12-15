import { LINK, REACH } from 'arm/trial/home/workspace/context/arm';

import type { Point } from './types';

const ceiling = ({ x, z }: Pick<Point, 'x' | 'z'>) => {
  const radius = Math.max(Math.hypot(x, z), REACH.min);
  const reach = LINK.upper + LINK.fore - REACH.slack;

  return radius >= reach
    ? -Infinity
    : LINK.base - LINK.hand + Math.sqrt(reach ** 2 - radius ** 2);
};

export { ceiling };
