import type { Hex } from 'arm/grid/hex';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Changes a pallet's plan: the order its cases go in, or where they go. */
const create = (hub: Hub) => {
  return {
    plan: (id: string, change: { queue?: string[]; to?: Hex }) => {
      return targets.plan(hub, id, change);
    },
  };
};

export { create };
