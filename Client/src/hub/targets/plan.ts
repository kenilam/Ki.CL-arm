import type { Hex } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';

/** Changes a pallet's plan: the order its cases go in, or where they go. */
const plan = (hub: Hub, id: string, change: { queue?: string[]; to?: Hex }) => {
  const target = hub.targets.get(id);

  if (target && !target.leaving) {
    target.queue = change.queue ?? target.queue;
    target.to = change.to ?? target.to;
    target.version += 1;
  }
};

export { plan };
