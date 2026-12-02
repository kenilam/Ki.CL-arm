import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import { create } from 'arm/station/station';

import { layoutOf } from './layout-of';

/** A station on every cell, each on its own link. */
const build = (hub: Hub) => {
  hub.cells.forEach(({ hex, arm }) => {
    return hub.stations.set(
      index(hex),
      create({
        id: arm,
        hex,
        layout: layoutOf(hub, hex),
        link: hub.connect(arm),
      })
    );
  });
};

export { build };
