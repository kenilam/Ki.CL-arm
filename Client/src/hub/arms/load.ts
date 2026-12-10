import { type Hex, index } from 'arm/grid/hex';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';

/** Starts the arm in `hex` over on the floor as it stands, alarm off. */
const load = (hub: Hub, hex: Hex) => {
  const found = hub.stations.get(index(hex));

  if (!found) {
    return;
  }

  hub.alarms.delete(found.id);
  found.load(obstacles.shifted(hub, hex));
};

export { load };
