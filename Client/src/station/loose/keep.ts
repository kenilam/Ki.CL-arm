import type { Hex } from 'arm/grid/hex';
import * as jobs from 'arm/station/jobs';
import { type Case, LOOSE } from 'arm/station/spec';
import { say, type Station } from 'arm/station/state';

/** A case loose in the arm's own cell stays its own where it rests, and goes to its buffer behind the cases queued, bound there for `to` (D178). */
const keep = (station: Station, own: Case, to: Hex | null) => {
  station.cases = { ...station.cases, [own.id]: own };

  if (station.loose.has(own.id)) {
    return;
  }

  station.loose.set(own.id, to);
  station.queue = [
    ...station.queue.filter(({ target }) => {
      return target !== own.id;
    }),
    { target: own.id, belt: null, to, of: LOOSE },
  ];
  say(station, { type: 'loose', target: own.id });

  if (
    station.job?.moves.some((move) => {
      return move.id === own.id;
    })
  ) {
    jobs.abandon(station);
  }
};

export { keep };
