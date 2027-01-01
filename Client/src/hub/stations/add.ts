import { index } from 'arm/grid/hex';
import type { Cell, Hub } from 'arm/hub/state';

import { layoutOf } from './layout-of';

const add = (hub: Hub, { arm, hex }: Cell) => {
  hub.stations.set(
    index(hex),
    hub.connect({
      id: arm,
      hex,
      layout: layoutOf(hub, hex),
      policy: hub.policy,
    })
  );
};

export { add };
