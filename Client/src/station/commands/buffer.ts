import { index } from 'arm/grid/hex';
import * as claims from 'arm/station/claims';
import * as jobs from 'arm/station/jobs';
import { BUFFER } from 'arm/station/spec';
import * as state from 'arm/station/state';

/**
 * The buffer's own queue (D132): the cases set aside on it, in the order
 * given, each sent on to the cell it was bound for when it was set aside.
 * A case taken off it while the arm works on it ends the job as a pallet's
 * does (D130).
 */
const buffer = (station: state.Station, queue: string[]) => {
  station.buffered = queue.filter((id) => {
    return station.aside.has(id);
  });

  const kept = station.queue.filter(({ of }) => {
    return of !== BUFFER;
  });
  const orders = station.buffered.flatMap((id) => {
    const to = station.aside.get(id)!;
    const here = index(to) === index(station.hex);
    const belt = here ? null : (claims.route(station, to) ?? null);

    if (!station.cases[id] || station.job?.target === id) {
      return [];
    }

    if (!here && !belt) {
      state.note(station, `no belt to ${to.q},${to.r}`, 'error');

      return [];
    }

    return [{ target: id, belt, of: BUFFER, to }];
  });

  station.queue = [...kept, ...orders];
  state.show(station);

  if (
    station.job?.of === BUFFER &&
    !station.buffered.includes(station.job.target)
  ) {
    return jobs.abandon(station);
  }

  if (station.job) {
    jobs.rethink(station);
  }
};

export { buffer };
