import type { Reason } from 'arm/grid/refused';
import type { Target } from 'arm/hub/board';
import type { Hub } from 'arm/hub/state';

import { taken } from './taken';

type Placed = Omit<Target, 'claimed' | 'leaving' | 'version'>;

/** Moves pallets to new places together (D113): each is taken off and put down at its new place, and when any new place is taken, every one goes back where it was. A pallet an arm holds, or with cases queued, doesn't move, since its plan names its cases where they stand. */
const move = (
  hub: Hub,
  moves: { from: string; target: Placed }[]
): Reason | null => {
  const old = moves.map(({ from }) => {
    return hub.targets.get(from);
  });

  if (
    old.some((target) => {
      return !target || target.claimed || target.leaving || target.queue.length;
    })
  ) {
    return 'working';
  }

  moves.forEach(({ from }) => {
    hub.targets.delete(from);
  });

  const placed: string[] = [];

  for (const { target } of moves) {
    // A pallet's id is its slot, so one standing where this one goes has its new id: nothing is excepted.
    if (taken(hub, target.at, '')) {
      placed.forEach((id) => {
        hub.targets.delete(id);
      });
      old.forEach((one) => {
        hub.targets.set(one!.id, one!);
      });

      return 'slot_taken';
    }

    hub.targets.set(target.id, {
      ...target,
      version: 0,
      claimed: null,
      leaving: false,
    });
    placed.push(target.id);
  }

  return null;
};

export { move };
