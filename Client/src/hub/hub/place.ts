import type { Target } from 'arm/hub/board';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Puts a pallet on the floor, unless something stands there already. */
const create = (hub: Hub) => {
  return {
    place: (target: Omit<Target, 'claimed' | 'leaving' | 'version'>) => {
      return targets.place(hub, target);
    },
  };
};

export { create };
