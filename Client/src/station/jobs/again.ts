import { type Station, waits } from 'arm/station/state';

import { hold } from './hold';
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

  // With the case on its pad there's nothing else to take, so the arm holds it with its alarm on till the cell changes.
  if (job && station.holding && waits(station, job.target)) {
    return hold(station);
  }

  if (job && (station.holding || station.cases[job.target])) {
    return replan(station);
  }

  station.job = null;

  if (station.idled) {
    rest(station);
  }
};

export { again };
