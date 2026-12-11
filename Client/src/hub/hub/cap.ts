import type { Hub } from 'arm/hub/state';

/** The most arms the machine runs and where the view rests, from which the hub picks the units that run each tick, and the arms of the units that wait (D187). */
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
  };
};

export { create };
