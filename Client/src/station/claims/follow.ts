import type { Board, Target } from 'arm/hub/board';
import type { Claim, Station } from 'arm/station/state';

import { finish } from './finish';
import { requeue } from './requeue';

/** A pallet this arm works: its plan is read again when it changed, and the arm stops working it once nothing of it is left to do. A case with no way yet keeps it worked, so it isn't let go and taken again every tick. */
const follow = (
  station: Station,
  target: Target,
  claim: Claim,
  board: Board
) => {
  const busy =
    station.queue.some((order) => {
      return order.of === target.id;
    }) ||
    station.job?.of === target.id ||
    [...station.parked.values()].some(({ of }) => {
      return of === target.id;
    });

  if (target.version !== claim.version) {
    requeue(station, target, claim);
  } else if (!busy) {
    finish(station, target, board);
  }
};

export { follow };
