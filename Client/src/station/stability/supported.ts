import { DECK } from 'arm/station/constants';
import { LEVEL, shared } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { SUPPORT } from './constants';

/**
 * Whether `box` stands on the boards, or with three quarters of its base on
 * the cases under it. Holding more than half its base keeps its centre over
 * what holds it, since any line through the centre halves the base.
 */
const supported = (box: Extent, others: Extent[]) => {
  if (Math.abs(box.min.y - DECK) < LEVEL) {
    return true;
  }

  const footprint = (box.max.x - box.min.x) * (box.max.z - box.min.z);
  const held = others
    .filter((other) => {
      return Math.abs(other.max.y - box.min.y) < LEVEL;
    })
    .reduce((sum, other) => {
      return sum + shared(other, box);
    }, 0);

  return held / footprint >= SUPPORT;
};

export { supported };
