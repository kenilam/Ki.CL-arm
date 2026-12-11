import type { Station } from 'arm/station/state';

import { replan } from './replan';
import { rest } from './rest';

/**
 * Plans again from where the arm stands, its first move slow (D176): the
 * job under way, or, with nothing left of one to plan, the way back to rest,
 * which an arm that only now has nothing to do is sent as it turns idle.
 */
const again = (station: Station) => {
  const { job } = station;

  station.slow = true;

  if (job && (station.holding || station.cases[job.target])) {
    return replan(station);
  }

  station.job = null;

  if (station.idled) {
    rest(station);
  }
};

export { again };
