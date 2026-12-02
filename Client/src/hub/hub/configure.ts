import type { Capacity } from 'arm/hub/board';
import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Sets how many pallets `arm` may pick up per period. */
const create = (hub: Hub) => {
  return {
    configure: (arm: string, capacity: Capacity) => {
      return arms.configure(hub, arm, capacity);
    },
  };
};

export { create };
