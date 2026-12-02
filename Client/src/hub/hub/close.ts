import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Closes every station's links. */
const create = (hub: Hub) => {
  return {
    close: () => {
      return arms.close(hub);
    },
  };
};

export { create };
