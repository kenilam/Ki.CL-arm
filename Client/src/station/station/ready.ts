import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** Whether this arm could take a case off `belt` now. */
const ready = (station: Station) => {
  return {
    ready: (belt: string) => {
      return belts.ready(station, belt);
    },
  };
};

export { ready };
