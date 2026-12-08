import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Sets the queue of `arm`'s buffer: the cases it set aside, in the order they go (D132). */
const create = (hub: Hub) => {
  return {
    buffer: (arm: string, queue: string[]) => {
      return arms.buffer(hub, arm, queue);
    },
  };
};

export { create };
