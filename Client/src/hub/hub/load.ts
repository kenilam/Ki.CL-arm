import type { Hex } from 'arm/grid/hex';
import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Starts the arm in `hex` over on the floor as it stands. */
const create = (hub: Hub) => {
  return {
    load: (hex: Hex) => {
      return arms.load(hub, hex);
    },
  };
};

export { create };
