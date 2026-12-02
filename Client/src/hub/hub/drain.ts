import * as clock from 'arm/hub/clock';
import type { Hub } from 'arm/hub/state';

/** The events since last asked. */
const create = (hub: Hub) => {
  return {
    drain: () => {
      return clock.drain(hub);
    },
  };
};

export { create };
