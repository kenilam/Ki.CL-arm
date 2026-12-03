import type { Point } from 'arm/protocol';

import { ceiling } from './ceiling';
import { REACH } from './constants';

/**
 * `point` pulled just inside the workspace: out from the turret, down from
 * the reach ceiling, up off the floor. A plan from where the pad is starts
 * here, since the pad can sit a hair outside after a fast move.
 */
const inside = (point: Point, margin = 0.02): Point => {
  const radius = Math.hypot(point.x, point.z);
  const least = REACH.min + margin;
  const scaled =
    radius < least
      ? {
          x: (point.x / (radius || 1)) * least,
          z: (point.z / (radius || 1)) * least,
        }
      : { x: point.x, z: point.z };
  const top = ceiling(scaled) - margin;

  return {
    ...scaled,
    y: Math.min(
      Number.isFinite(top) ? top : point.y,
      Math.max(REACH.floor + margin, point.y)
    ),
  };
};

export { inside };
