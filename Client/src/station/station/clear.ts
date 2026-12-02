import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** Whether nothing is in this arm's pick zone on `belt`. */
const clear = (station: Station) => {
  return {
    clear: (belt: string) => {
      return belts.clear(station, belt);
    },
  };
};

export { clear };
