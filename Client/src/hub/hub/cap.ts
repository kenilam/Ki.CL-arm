import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

/**
 * The most arms the machine runs and where the view rests, from which the
 * hub picks the units that run each tick; the arms of the units that wait;
 * and its capacity, the arms that run and the arms the nearest unit waiting
 * for the cap would add, for the worker that learns the cap (D187); a unit
 * standing by while a station builds its worlds isn't one (D208).
 */
const create = (hub: Hub) => {
  return {
    cap: (arms: number) => {
      hub.cap = arms;
    },
    view: (at: NonNullable<Hub['view']>) => {
      hub.view = at;
    },
    waiting: () => {
      return hub.waiting;
    },
    capacity: () => {
      return {
        running: hub.cells.length - hub.waiting.size,
        next:
          cap.order(hub).find((unit) => {
            return unit.some(({ arm }) => {
              return hub.waiting.has(arm) && !hub.standing.has(arm);
            });
          })?.length ?? null,
      };
    },
  };
};

export { create };
