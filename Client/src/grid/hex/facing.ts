import { SIDES, STEPS } from './constants';
import type { Hex } from './types';

/** Which side of `from` faces `to`, if they touch. */
const facing = (from: Hex, to: Hex) => {
  return SIDES.find((side) => {
    return from.q + STEPS[side].q === to.q && from.r + STEPS[side].r === to.r;
  });
};

export { facing };
