import { note, type Station, waits } from 'arm/station/state';

import { request } from './request';
import { think } from './think';
import { unpark } from './unpark';

/** Each refused case planned again in turn; any with a way now goes back in the queue. */
function* plan(station: Station) {
  for (const [target, { belt, of, to }] of station.parked) {
    if (!station.cases[target]) {
      unpark(station, target);

      continue;
    }

    if (waits(station, target)) {
      continue;
    }

    const found = yield* request(station, { belt, target, of, to });

    if ('moves' in found && station.parked.has(target)) {
      unpark(station, target);
      station.queue.push({ belt, target, of, to });
      note(station, 'retry', 'info', { case: target });
    }
  }
}

/** Tries the refused cases again, a few pauses a tick (D177). */
const retry = (station: Station) => {
  if (!station.telemetry) {
    return;
  }

  think({
    station,
    by: 'retry',
    begin: () => {
      return station.parked.size ? plan(station) : null;
    },
  });
};

export { retry };
