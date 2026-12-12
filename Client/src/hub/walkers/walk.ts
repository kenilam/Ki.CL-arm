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
 * stands until it's dropped (D188). What it took is kept for the readout.
 */
const walk = (hub: Hub, steps: number) => {
  const dt = hub.playing && !hub.held ? steps * TICK : 0;
  const start = performance.now();

  hub.stepped = { took: 0, walkers: new Map() };

  if (!hub.walkers.size || !dt) {
    return;
  }

  const seen = sight(hub);

  hub.walkers.forEach((one) => {
    const was = { at: performance.now(), searches: one.searches };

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
      grid: grid(hub, seen, one.height),
      dt: one.id === hub.dragging ? 0 : dt,
    });
    hub.stepped.walkers.set(one.id, {
      took: performance.now() - was.at,
      searches: one.searches - was.searches,
    });
  });
  walled(hub);
  hub.stepped.took = performance.now() - start;
};

export { walk };
