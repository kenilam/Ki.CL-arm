import type { Hub } from 'arm/hub/state';

import { add } from './add';

/** A station on every cell, each on its own link. */
const build = (hub: Hub) => {
  hub.cells.forEach((cell) => {
    return add(hub, cell);
  });
};

export { build };
