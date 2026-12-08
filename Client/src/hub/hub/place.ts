import type { Target } from 'arm/hub/board';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';
import * as structure from 'arm/hub/structure';

/** Puts a pallet on the floor, unless something stands there already, bound where its arm sends cases. */
const create = (hub: Hub) => {
  return {
    place: (target: Omit<Target, 'claimed' | 'leaving' | 'version'>) => {
      const reason = targets.place(hub, target);

      if (reason) {
        return reason;
      }

      // A draft can hold a pallet bound for its own cell from before its arm had a belt.
      structure.rebind(hub);

      return null;
    },
  };
};

export { create };
