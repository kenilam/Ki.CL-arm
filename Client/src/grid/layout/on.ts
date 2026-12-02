import type { Side } from 'arm/grid/hex';

import { slot } from './slot';
import type { Vector } from './types';

/** Whether `at` is the slot on `side`. */
const on = (at: Vector | null, side: Side) => {
  return (
    !!at && Math.hypot(at[0] - slot(side)[0], at[2] - slot(side)[2]) < 1e-9
  );
};

export { on };
