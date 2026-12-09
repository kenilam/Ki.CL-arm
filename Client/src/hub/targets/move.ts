import type { Reason } from 'arm/grid/refused';
import type { Target } from 'arm/hub/board';
import * as obstacles from 'arm/hub/obstacles';
import * as room from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

import { taken } from './taken';
import { working } from './working';

type Placed = Omit<Target, 'claimed' | 'leaving' | 'version'>;

/** Moves pallets to new places together (D113): each is taken off and put down at its new place, and when any new place is taken, or one would stand in an obstacle (D166), every one goes back where it was. A working pallet doesn't move. */
const move = (
  hub: Hub,
  moves: { from: string; target: Placed }[]
): Reason | null => {
  const old = moves.map(({ from }) => {
    return hub.targets.get(from);
  });

  if (
    old.some((target) => {
      return !target || working(target);
    })
  ) {
    return 'working';
  }

  const before = obstacles.room(hub);
  const placed: string[] = [];
  const back = (reason: Reason) => {
    placed.forEach((id) => {
      hub.targets.delete(id);
    });
    old.forEach((one) => {
      hub.targets.set(one!.id, one!);
    });

    return reason;
  };

  moves.forEach(({ from }) => {
    hub.targets.delete(from);
  });

  for (const { target } of moves) {
    // A pallet's id is its slot, so one standing where this one goes has its new id: nothing is excepted.
    if (taken(hub, target.at, '')) {
      return back('slot_taken');
    }

    hub.targets.set(target.id, {
      ...target,
      version: 0,
      claimed: null,
      leaving: false,
    });
    placed.push(target.id);
  }

  return room.overlapped(before, obstacles.room(hub)) ? back('blocked') : null;
};

export { move };
