import type { Point } from 'arm/protocol';

import type { Belt } from './types';

/** Where a point `distance` along a belt and `lateral` right of its middle is, in this arm's frame. */
const onBelt = (found: Belt, distance: number, lateral = 0): Point => {
  return {
    x:
      distance * Math.cos(found.heading) +
      (found.lateral + lateral) * Math.cos(found.heading - Math.PI / 2),
    y: found.height,
    z:
      distance * Math.sin(found.heading) +
      (found.lateral + lateral) * Math.sin(found.heading - Math.PI / 2),
  };
};

export { onBelt };
