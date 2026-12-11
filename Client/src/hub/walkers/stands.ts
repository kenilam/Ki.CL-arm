import type { Obstacle } from 'arm/protocol';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

import { moved } from './moved';

/**
 * Where a change from `was` to `box` would have an obstacle stand, from
 * and to, for the room check. A walker only set taller or shorter grows
 * where it has walked to, not where it was put, so a height that no longer
 * fits there is refused, as for an obstacle (D188).
 */
const stands = (hub: Hub, was: Obstacle, box: Obstacle) => {
  const one = hub.walkers.get(box.id);

  if (!one || moved(was, box)) {
    return { from: was, to: box };
  }

  return {
    from: { ...walker.body(one), shape: box.shape },
    to: {
      ...walker.body({ ...one, height: box.max.y - box.min.y }),
      shape: box.shape,
    },
  };
};

export { stands };
