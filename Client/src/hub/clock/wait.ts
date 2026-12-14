import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

import { building } from './building';

/**
 * Picks the units that run this tick, under the cap, nearest the view
 * first, and notes each arm whose unit starts standing by or runs again,
 * which opens and closes the state on its badge (D187). A unit with a
 * station still building its worlds after a takeover stands by too, out of
 * the pick and with no note, since the cap isn't why (D208).
 */
const wait = (hub: Hub) => {
  const standing = building(hub);
  const was = new Set(
    [...hub.waiting].filter((arm) => {
      return !hub.standing.has(arm);
    })
  );
  const capped = cap.pick({
    ranked: cap.order(hub).filter((unit) => {
      return !unit.some(({ arm }) => {
        return standing.has(arm);
      });
    }),
    cap: hub.cap,
  });

  hub.standing = standing;
  hub.waiting = new Set([...capped, ...standing]);
  hub.cells.forEach(({ hex, arm }) => {
    const now = capped.has(arm);

    if (now === was.has(arm)) {
      return;
    }

    hub.events.push({
      hex,
      arm,
      event: now
        ? { type: 'note', key: 'standby', level: 'info' }
        : { type: 'note', key: 'resumed', level: 'confirm' },
    });
  });
};

export { wait };
