import { index } from 'arm/grid/hex';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

const abandon = (hub: Hub) => {
  hub.targets.forEach(({ at, id }) => {
    const worked = targets.reach(at).some((hex) => {
      return hub.stations.has(index(hex));
    });

    if (!worked) {
      targets.remove(hub, id);
    }
  });
};

export { abandon };
