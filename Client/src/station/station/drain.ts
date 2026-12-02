import * as watchers from 'arm/station/watchers';
import type { Station } from 'arm/station/state';

/** The events since last asked. */
const drain = (station: Station) => {
  return () => {
    return watchers.drain(station);
  };
};

export { drain };
