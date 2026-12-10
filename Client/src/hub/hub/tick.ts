import * as clock from 'arm/hub/clock';
import type { Hub } from 'arm/hub/state';

/** Runs the floor and every arm's world for `steps` steps of the arms' clock. */
const create = (hub: Hub) => {
  return {
    tick: (steps: number) => {
      return clock.tick(hub, steps);
    },
  };
};

export { create };
