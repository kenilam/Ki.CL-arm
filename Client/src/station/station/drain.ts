import * as watchers from 'arm/station/watchers';
import type { Station } from 'arm/station/state';

/** The events since last asked. */
const create = (station: Station) => {
  return {
    drain: () => {
      return watchers.drain(station);
    },
  };
};

export { create };
