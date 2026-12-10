import type { Link } from 'arm/protocol';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

/** Puts `arm` on `to` instead of the link it has now, at once. Both arms hear of what stands round them on the next tick. */
const relink = (hub: Hub, arm: string, to: Link) => {
  const found = stations.find(hub, arm);

  if (!found) {
    return;
  }

  hub.told.delete(found);
  found.relink(to);
};

export { relink };
