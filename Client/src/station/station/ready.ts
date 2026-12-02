import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** Whether this arm could take a case off `belt` now. */
const create = (station: Station) => {
  return {
    ready: (belt: string) => {
      return belts.ready(station, belt);
    },
  };
};

export { create };
