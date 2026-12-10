import { type Hex, index } from 'arm/grid/hex';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';

/** Tells the station just moved to `hex` the obstacles in its new frame. Its arm's world hears what stands round it there on the next tick. */
const restage = (hub: Hub, hex: Hex) => {
  const found = hub.stations.get(index(hex));

  if (!found) {
    return;
  }

  found.obstacles(obstacles.shifted(hub, hex), false);
};

export { restage };
