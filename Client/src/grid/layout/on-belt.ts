import type { Point } from 'arm/protocol';

import type { Belt } from './types';

/** Where a point `distance` along a belt is, in this arm's frame. */
const onBelt = (found: Belt, distance: number): Point => {
  return {
    x:
      distance * Math.cos(found.heading) +
      found.lateral * Math.cos(found.heading - Math.PI / 2),
    y: found.height,
    z:
      distance * Math.sin(found.heading) +
      found.lateral * Math.sin(found.heading - Math.PI / 2),
  };
};

export { onBelt };
