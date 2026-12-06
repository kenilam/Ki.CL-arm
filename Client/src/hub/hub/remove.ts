import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Takes a pallet off the floor; one an arm is working goes once the arm has finished the case it's on. */
const create = (hub: Hub) => {
  return {
    remove: (id: string) => {
      return targets.remove(hub, id);
    },
  };
};

export { create };
