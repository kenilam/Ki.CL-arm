import * as physics from 'arm/physics';
import type { Station } from 'arm/station/state';

/** How big MuJoCo's heap is on the station's thread, which its arm's world and its planner's two share. */
const create = (station: Station) => {
  return {
    heap: () => {
      return physics.heap(station.scratch);
    },
  };
};

export { create };
