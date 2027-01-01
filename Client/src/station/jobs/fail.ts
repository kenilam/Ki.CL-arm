import { cell, note, say, type Station, waits } from 'arm/station/state';
import { AGAIN } from 'arm/station/constants';

/**
 * The policy failed its goal (D368). The case is refused, tried again every
 * `AGAIN` seconds and after each set-down, until it has failed `TRIES` times
 * in a row: then it waits for the cell to change, which the log says once.
 * A case still on the pad keeps its job, since the arm can take no other.
 */
const fail = (station: Station) => {
  const { job, holding } = station;

  if (!job) {
    return;
  }

  const { belt, of, target, to } = job;
  const now = cell(station);
  const last = station.failures.get(target);

  station.failures.set(target, {
    count: last?.cell === now ? last.count + 1 : 1,
    cell: now,
  });

  if (waits(station, target)) {
    note(station, 'gave_up', 'warning', { case: target });
  }

  if (holding) {
    return;
  }

  station.job = null;
  station.parked.set(target, { across: [], belt, of, to });
  station.again = station.clock + AGAIN;
  say(station, { type: 'refuse', target, across: [] });
};

export { fail };
