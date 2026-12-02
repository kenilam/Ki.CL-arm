import type { Point } from 'arm/protocol';

import { SAMPLE } from './constants';

/** The pad positions along a straight line. */
const line = (from: Point, to: Point): Point[] => {
  const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const count = Math.max(1, Math.ceil(length / SAMPLE));

  return Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;

    return {
      x: from.x + (to.x - from.x) * share,
      y: from.y + (to.y - from.y) * share,
      z: from.z + (to.z - from.z) * share,
    };
  });
};

export { line };
