import type { Extent } from 'arm/trial/home/workspace/context/spec';
import { LEVEL } from 'arm/trial/home/workspace/context/world';

import { TOUCH } from './constants';

const block = (box: Extent, others: Extent[]) => {
  const found = [box];

  for (const one of found) {
    for (const other of others) {
      if (
        !found.includes(other) &&
        Math.abs(other.max.y - box.max.y) < LEVEL &&
        other.min.x < one.max.x + TOUCH &&
        other.max.x > one.min.x - TOUCH &&
        other.min.z < one.max.z + TOUCH &&
        other.max.z > one.min.z - TOUCH
      ) {
        found.push(other);
      }
    }
  }

  return found;
};

export { block };
