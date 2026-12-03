import { RADIUS } from './constants';
import type { Hex } from './types';

/** Where a cell's centre is on the floor, in metres. */
const centre = ({ q, r }: Hex) => {
  return {
    x: RADIUS * 1.5 * q,
    z: RADIUS * Math.sqrt(3) * (r + q / 2),
  };
};

export { centre };
