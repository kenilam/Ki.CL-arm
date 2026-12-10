import * as obstacles from 'arm/hub/obstacles';
import * as place from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

import { belts } from './belts';
import { solids } from './solids';

/** Tells each arm's world what stands round it, whenever that has changed since it was last told. */
const send = (hub: Hub) => {
  const floor = {
    obstacles: hub.blocks,
    pallets: place.pallets(obstacles.room(hub)),
    belts: belts(hub),
  };

  hub.stations.forEach((one) => {
    const next = solids({ hex: one.hex, ...floor });
    const stamp = JSON.stringify(next);

    if (hub.told.get(one) === stamp) {
      return;
    }

    hub.told.set(one, stamp);
    one.solids(next);
  });
};

export { send };
