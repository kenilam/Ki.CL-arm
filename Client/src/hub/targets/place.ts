import type { Reason } from 'arm/grid/refused';
import type { Target } from 'arm/hub/board';
import * as obstacles from 'arm/hub/obstacles';
import * as room from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

import { taken } from './taken';

/** Puts a pallet on the floor, with its cases and the order they go in, unless something stands there already or it would stand in an obstacle (D166). */
const place = (
  hub: Hub,
  target: Omit<Target, 'claimed' | 'leaving' | 'version'>
): Reason | null => {
  if (taken(hub, target.at, target.id)) {
    return 'slot_taken';
  }

  const before = obstacles.room(hub);

  hub.targets.set(target.id, {
    ...target,
    version: 0,
    claimed: null,
    leaving: false,
  });

  if (room.overlapped(before, obstacles.room(hub))) {
    hub.targets.delete(target.id);

    return 'blocked';
  }

  return null;
};

export { place };
