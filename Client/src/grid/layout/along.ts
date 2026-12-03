import { heading as bearing, type Side } from 'arm/grid/hex';

import type { Vector } from './types';

/** A point this far out through a side, at height `y`. */
const along = (side: Side, distance: number, y = 0): Vector => {
  return [
    distance * Math.cos(bearing(side)),
    y,
    distance * Math.sin(bearing(side)),
  ];
};

export { along };
