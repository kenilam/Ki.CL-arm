import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

/**
 * Picks the units that run this tick, under the cap, nearest the view
 * first, and notes each arm whose unit starts standing by or runs again,
 * which opens and closes the state on its badge (D187).
 */
const wait = (hub: Hub) => {
  const was = hub.waiting;

  hub.waiting = cap.pick({ ranked: cap.order(hub), cap: hub.cap });
  hub.cells.forEach(({ hex, arm }) => {
    const now = hub.waiting.has(arm);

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
