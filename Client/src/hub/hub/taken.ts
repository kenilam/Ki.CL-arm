import type { Target } from 'arm/hub/board';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Whether a slot, or the one facing it across the edge, already holds something. */
const create = (hub: Hub) => {
  return {
    taken: (at: Target['at'], except: string) => {
      return targets.taken(hub, at, except);
    },
  };
};

export { create };
