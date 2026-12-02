import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Greets `arm` again, as at load, for an arm that restarted under a running hub. */
const create = (hub: Hub) => {
  return {
    wake: (arm: string) => {
      return arms.wake(hub, arm);
    },
  };
};

export { create };
