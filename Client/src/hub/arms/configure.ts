import type { Capacity } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

/** Sets how many pallets `arm` may pick up per period. */
const configure = (hub: Hub, arm: string, capacity: Capacity) => {
  return stations.find(hub, arm)?.configure(capacity);
};

export { configure };
