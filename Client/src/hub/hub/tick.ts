import * as clock from 'arm/hub/clock';
import type { Hub } from 'arm/hub/state';

/** Runs the floor for `dt` seconds. */
const create = (hub: Hub) => {
  return {
    tick: (dt: number) => {
      return clock.tick(hub, dt);
    },
  };
};

export { create };
