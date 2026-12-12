import type { Walker } from 'arm/walker';

import { WAKE } from './constants';
import type { Meter, Stats } from './types';

/** The walkers' part of the report: their share of each update, and each walker's state, the time its steps took and the ways it searched for since the last report (D188). */
const walking = ({
  meter: { ticks, walking: took, walkers: metered },
  walkers,
}: {
  meter: Meter;
  walkers: Walker[];
}): Pick<Stats, 'walking' | 'walkers'> => {
  return {
    walking: took / ticks / WAKE,
    walkers: walkers.map((one) => {
      const stepped = metered.get(one.id);

      return {
        walker: one.id,
        took: stepped?.took ?? 0,
        searches: stepped?.searches ?? 0,
        state: one.state,
      };
    }),
  };
};

export { walking };
