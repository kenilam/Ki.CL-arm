import type { Target } from 'arm/hub/board';
import * as jobs from 'arm/station/jobs';
import * as state from 'arm/station/state';

import { here } from './here';
import { route } from './route';

/**
 * Queues the target's cases still to go, in its order, each onto the belt
 * toward its cell, or onto a pallet of this arm's own when they are bound
 * for this cell.
 */
const requeue = (
  station: state.Station,
  target: Target,
  claim: state.Claim
) => {
  const belt = here(station, target)
    ? null
    : (route(station, target.to) ?? null);
  const kept = station.queue.filter((order) => {
    return order.of !== target.id;
  });

  if (!belt && !here(station, target)) {
    state.note(station, `no belt to ${target.to.q},${target.to.r}`, 'error');

    return;
  }

  const orders = target.queue
    .filter((one) => {
      return station.cases[one] && station.job?.target !== one;
    })
    .map((one) => {
      return { target: one, belt, of: target.id, to: target.to };
    });

  station.queue = [...kept, ...orders];
  claim.version = target.version;

  if (station.job) {
    jobs.rethink(station);
  }
};

export { requeue };
