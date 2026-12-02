import type { Capacity } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';

/** Sets how many pallets `arm` may pick up per period. */
const configure = (hub: Hub, arm: string, capacity: Capacity) => {
  return [...hub.stations.values()]
    .find((one) => {
      return one.id === arm;
    })
    ?.configure(capacity);
};

export { configure };
