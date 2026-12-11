import type { Obstacle } from 'arm/protocol';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

/** Each walker where it is now, as an obstacle on the floor: nothing may be put or moved into one (D188). */
const bodies = (hub: Hub): Obstacle[] => {
  return [...hub.walkers.values()].map((one) => {
    return { ...walker.body(one), shape: 'walker' };
  });
};

export { bodies };
