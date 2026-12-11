import { TICK } from 'arm/physics/constants';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

import { grid } from './grid';
import { sight } from './sight';
import { walled } from './walled';

/**
 * Steps every walker by the tick's time, each seeing where the others are
 * by then. Paused, or held while the visitor drags a change to the
 * stations, no walker moves (D163, D181), and the one the visitor drags
 * stands until it's dropped (D188).
 */
const walk = (hub: Hub, steps: number) => {
  const dt = hub.playing && !hub.held ? steps * TICK : 0;

  if (!hub.walkers.size || !dt) {
    return;
  }

  const seen = sight(hub);
  const built = grid(hub, seen);

  hub.walkers.forEach((one) => {
    walker.step({
      walker: one,
      sight: {
        ...seen,
        walkers: [...hub.walkers.values()]
          .filter(({ id }) => {
            return id !== one.id;
          })
          .map(walker.body),
      },
      grid: built,
      dt: one.id === hub.dragging ? 0 : dt,
    });
  });
  walled(hub);
};

export { walk };
