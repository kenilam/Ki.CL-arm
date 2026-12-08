import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

/** Gives `arm`'s buffer its queue (D132). */
const buffer = (hub: Hub, arm: string, queue: string[]) => {
  return stations.find(hub, arm)?.buffer(queue);
};

export { buffer };
