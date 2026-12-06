import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

import type { Next } from './next';

const laid = (hub: Hub, next: Next) => {
  const proposed: Hub = {
    ...hub,
    ...next,
    floor: [],
    riders: new Map(hub.riders),
    running: new Map(hub.running),
  };

  lines.lay(proposed);

  return {
    proposed,
    layouts: new Map(
      proposed.cells.map(({ hex }) => {
        return [index(hex), stations.layoutOf(proposed, hex)];
      })
    ),
  };
};

export { laid };
