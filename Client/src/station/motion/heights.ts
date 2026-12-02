import type { Point } from 'arm/protocol';
import { ceiling } from 'arm/model/kinematics';

import { CLEARANCE, HEADROOM, RISE } from './constants';

/** The travel heights worth trying between two spots, lowest first. */
const heights = (from: Point, to: Point, highest: number, hanging: number) => {
  const top = Math.min(ceiling(from), ceiling(to)) - HEADROOM;
  const low = Math.max(highest + hanging + CLEARANCE, from.y, to.y);
  const found: number[] = [];

  for (let y = low; y < top; y += RISE) {
    found.push(y);
  }

  // A swing may start by coming down, from a pad held higher than the arm can reach over the way; never end by going up.
  return [...found, top].filter((y) => {
    return y >= to.y - 1e-6;
  });
};

export { heights };
