import { NUMBERS } from 'arm/policy';
import { distance } from 'arm/policy/vectors';
import type { Point } from 'arm/protocol';

/** How near a slow start's pad stands to lifting its cap (D368). */
const lift = ({ pad, slow }: { pad: Point; slow: Point | null }) => {
  return {
    distance:
      slow === null
        ? Infinity
        : Math.abs(distance(pad, slow) - NUMBERS.speed.lift),
  };
};

export { lift };
