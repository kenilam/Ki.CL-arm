import type { Board, Target } from 'arm/hub/board';
import type { Claim, Station } from 'arm/station/state';

import { detach } from './detach';
import { requeue } from './requeue';

/** A pallet this arm works: its plan is read again when it changed, and it goes back once nothing of it is left to do. A case with no way yet keeps it, so it isn't put back and taken again every tick. */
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
    detach(station, target, board);
  }
};

export { follow };
