import { index } from 'arm/grid/hex';
import type { Cell, Hub } from 'arm/hub/state';
import { create } from 'arm/station/station';

import { layoutOf } from './layout-of';

const add = (hub: Hub, { arm, hex }: Cell) => {
  hub.stations.set(
    index(hex),
    create({
      id: arm,
      hex,
      layout: layoutOf(hub, hex),
      link: hub.connect(arm),
    })
  );
};

export { add };
