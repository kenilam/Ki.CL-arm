import { MANUAL } from 'arm/station/constants';
import { send, type Station } from 'arm/station/state';

import { resume } from './resume';

/** Sends the arm back along the path it came, at `MANUAL` (D176); false when there's no path to retrace. */
const backOff = (station: Station) => {
  if (!station.trail.length) {
    return false;
  }

  station.backing = send(
    station,
    station.trail.toReversed().map((to) => {
      return { do: 'move', to, ease: 'swing', speed: MANUAL };
    })
  );
  resume(station);

  return true;
};

export { backOff };
