import type { Point } from 'arm/protocol';

import { around } from './around';

/** Which way round the base is shorter from `from` to `to`. */
const shortWay = (from: Point, to: Point): 1 | -1 => {
  let sweep = around(to) - around(from);

  while (sweep > Math.PI) {
    sweep -= Math.PI * 2;
  }
  while (sweep < -Math.PI) {
    sweep += Math.PI * 2;
  }

  return sweep >= 0 ? 1 : -1;
};

export { shortWay };
