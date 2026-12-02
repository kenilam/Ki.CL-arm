import type { Board } from 'arm/hub/board';
import type { Rider } from 'arm/station/events';
import * as clock from 'arm/station/clock';
import type { Station } from 'arm/station/state';

/** One step of `dt` seconds, with what rides the belts past here and which of them run. */
const create = (station: Station) => {
  return {
    tick: (
      dt: number,
      board?: Board,
      riders: Rider[] = [],
      moving: string[] = []
    ) => {
      return clock.tick(station, dt, board, riders, moving);
    },
  };
};

export { create };
