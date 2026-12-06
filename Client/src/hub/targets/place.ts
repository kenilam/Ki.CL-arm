import { index } from 'arm/grid/hex';
import type { Reason } from 'arm/grid/refused';
import type { Target } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';

import { taken } from './taken';

/** Puts a pallet on the floor, with its cases and the order they go in, unless something stands there already. */
const place = (
  hub: Hub,
  target: Omit<Target, 'claimed' | 'leaving' | 'version'>
): Reason | null => {
  if (taken(hub, target.at, target.id)) {
    hub.events.push({
      hex: target.at.parent,
      arm: 'hub',
      event: {
        type: 'note',
        level: 'error',
        text: `no room for ${target.id}`,
        detail: `slot ${target.at.slot} of ${index(target.at.parent)} is taken, or the one facing it`,
      },
    });

    return 'slot_taken';
  }

  hub.targets.set(target.id, {
    ...target,
    version: 0,
    claimed: null,
    leaving: false,
  });

  return null;
};

export { place };
