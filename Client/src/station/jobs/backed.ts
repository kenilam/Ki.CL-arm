import type { Station } from 'arm/station/state';

import { accepted } from './accepted';
import { recover } from './recover';

/** A back-off ends once the planner takes the arm's pose (D176). */
const backed = (station: Station) => {
  if (station.backing !== null && accepted(station)) {
    recover(station);
  }
};

export { backed };
