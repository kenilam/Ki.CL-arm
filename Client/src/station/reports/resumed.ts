import { recover } from 'arm/station/jobs';
import type { Station } from 'arm/station/state';

/** The arm's sensors have read clear of the walkers it stopped for (D188): it plans again from where it stands, as after any P0 (D176). */
const resumed = (station: Station) => {
  if (!station.yielding) {
    return;
  }

  station.yielding = false;
  recover(station);
};

export { resumed };
