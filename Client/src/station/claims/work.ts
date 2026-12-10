import type { Target } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { requeue } from './requeue';

/** Starts working a pallet it holds: its queued cases become orders. */
const work = (station: state.Station, target: Target, claim: state.Claim) => {
  claim.working = true;
  state.note(station, 'claimed', 'info', {
    pallet: target.id,
    count: target.queue.length,
  });
  requeue(station, target, claim);
  state.show(station);
};

export { work };
