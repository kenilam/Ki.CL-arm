import { index } from 'arm/grid/hex';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

const abandon = (hub: Hub) => {
  hub.targets.forEach(({ at, id }) => {
    if (!hub.stations.has(index(at.parent))) {
      targets.remove(hub, id);
    }
  });
};

export { abandon };
