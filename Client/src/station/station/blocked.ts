import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** The belts whose pick zone here has a case waiting for this arm. */
const blocked = (station: Station) => {
  return {
    blocked: () => {
      return belts.blocked(station);
    },
  };
};

export { blocked };
