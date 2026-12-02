import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Takes a pallet off the floor, unless an arm is working it. */
const create = (hub: Hub) => {
  return {
    remove: (id: string) => {
      return targets.remove(hub, id);
    },
  };
};

export { create };
