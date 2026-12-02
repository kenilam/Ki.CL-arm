import type { Board, Target } from 'arm/hub/board';
import type { Claim, Station } from 'arm/station/state';

import { detach } from './detach';
import { requeue } from './requeue';

/** A pallet this arm works: its plan is read again when it changed, and it goes back once nothing of it is left to do. */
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
    (!!station.job && target.queue.includes(station.job.target));

  if (target.version !== claim.version) {
    requeue(station, target, claim);
  } else if (!busy) {
    detach(station, target, board);
  }
};

export { follow };
