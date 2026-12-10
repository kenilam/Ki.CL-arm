import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

/** Greets `arm` again, as at load: stop, reset and rest, and what stands round it on the next tick. For an arm that restarted under a running hub. */
const wake = (hub: Hub, arm: string) => {
  const found = stations.find(hub, arm);

  if (!found) {
    return;
  }

  hub.told.delete(found);
  found.wake();
};

export { wake };
