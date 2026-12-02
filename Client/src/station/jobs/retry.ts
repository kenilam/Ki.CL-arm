import { label, note, type Station } from 'arm/station/state';

import { request } from './request';
import { unpark } from './unpark';

/** Tries the refused cases again: any with a way now go back in the queue. */
const retry = (station: Station) => {
  if (!station.telemetry) {
    return;
  }

  station.parked.forEach(({ belt, of, to }, target) => {
    if (!station.cases[target]) {
      return unpark(station, target);
    }

    if ('moves' in request(station, { belt, target, of, to })) {
      unpark(station, target);
      station.queue.push({ belt, target, of, to });
      note(station, `trying ${label(target)} again`, 'info');
    }
  });
};

export { retry };
