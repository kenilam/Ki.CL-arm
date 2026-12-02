import * as watchers from 'arm/station/watchers';
import type { Station } from 'arm/station/state';

/** The cell as the station has it, for the hub. */
const create = (station: Station) => {
  return {
    snapshot: () => {
      return watchers.snapshot(station);
    },
  };
};

export { create };
