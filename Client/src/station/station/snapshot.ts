import * as watchers from 'arm/station/watchers';
import type { Station } from 'arm/station/state';

/** The cell as the station has it, for the hub. */
const snapshot = (station: Station) => {
  return () => {
    return watchers.snapshot(station);
  };
};

export { snapshot };
