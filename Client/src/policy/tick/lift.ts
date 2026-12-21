import { NUMBERS } from 'arm/policy/numbers';
import { distance } from 'arm/policy/vectors';
import type { Point } from 'arm/protocol';

/** Where the slow start began while its cap holds, and none once the pad is `NUMBERS.speed.lift` from it, for the rest of the goal (D368). */
const lift = ({ pad, slow }: { pad: Point; slow: Point | null }) => {
  if (slow === null) {
    return null;
  }

  return distance(pad, slow) < NUMBERS.speed.lift ? slow : null;
};

export { lift };
