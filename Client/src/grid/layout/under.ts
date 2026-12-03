import type { Side } from 'arm/grid/hex';

import { PALLET } from './constants';
import { slot } from './slot';
import type { Belt } from './types';

/** Whether a slot lies under a belt, give or take a pallet's reach. */
const under = (found: Belt, side: Side) => {
  const [x, , z] = slot(side);
  const sideways =
    x * Math.cos(found.heading - Math.PI / 2) +
    z * Math.sin(found.heading - Math.PI / 2);

  return (
    Math.abs(sideways - found.lateral) <
    PALLET.size[0] / 2 + found.width / 2 + 0.1
  );
};

export { under };
