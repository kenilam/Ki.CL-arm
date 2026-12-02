import type { Rider } from 'arm/station/events';
import * as belts from 'arm/station/belts';
import type { Station } from 'arm/station/state';

/** A case the belt has brought to the pick zone at the end of the line; says whether it was taken. */
const receive = (station: Station) => {
  return {
    receive: (rider: Rider) => {
      return belts.receive(station, rider);
    },
  };
};

export { receive };
