import type { Hub } from 'arm/hub/state';

import { add } from './add';

/** A station on every cell, each where the hub's `connect` starts it. */
const build = (hub: Hub) => {
  hub.cells.forEach((cell) => {
    return add(hub, cell);
  });
};

export { build };
