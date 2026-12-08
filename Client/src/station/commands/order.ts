import type { Hex } from 'arm/grid/hex';
import * as jobs from 'arm/station/jobs';
import * as state from 'arm/station/state';

/** Sends `target` off on belt `line`, after whatever is queued; `to` is the cell it's bound for, if known. */
const order = (
  station: state.Station,
  target: string,
  line: string,
  to: Hex | null = null
) => {
  const belt = station.layout.belts.find((one) => {
    return one.id === line;
  });

  if (!belt) {
    state.note(station, 'no_belt', 'error', { case: target });

    return false;
  }

  if (
    !station.cases[target] ||
    station.queue.some((queued) => {
      return queued.target === target;
    }) ||
    station.job?.target === target
  ) {
    return false;
  }

  station.queue.push({ belt, target, of: null, to });
  state.note(station, 'queued', 'confirm', { case: target });

  if (station.job) {
    jobs.rethink(station);
  }

  return true;
};

export { order };
