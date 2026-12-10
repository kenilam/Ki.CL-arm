import type { Placement } from 'arm/protocol';
import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** Hands the hub the cases set on a belt that came to rest there in the tick that `moved` ends (D178). */
const create = (station: Station) => {
  return {
    land: (moved: Placement[]) => {
      return belts.land(station, moved);
    },
  };
};

export { create };
