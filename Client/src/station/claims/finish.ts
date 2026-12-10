import * as layout from 'arm/grid/layout';
import type { Board, Target } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { standing } from './standing';

/** Stops working a pallet: the hub gets its pile as it stands, from the pallet's centre, and what's left of its queue, and the station keeps the pile (D178). */
const finish = (station: state.Station, target: Target, board: Board) => {
  const claim = station.claims.get(target.id)!;
  const [x, y, z] = layout.slot(claim.side);
  const left = standing(station, claim.side);

  claim.working = false;
  board.release(
    target.id,
    left.map((one) => {
      return {
        ...one,
        at: { x: one.at.x - x, y: one.at.y - y, z: one.at.z - z },
      };
    }),
    // Only what still stands on the pallet is left to send; the rest went out or waits on the buffer.
    target.queue.filter((one) => {
      return left.some(({ id: kept }) => {
        return kept === one;
      });
    })
  );
  state.note(station, 'released', 'info', { pallet: target.id });
  state.show(station);
};

export { finish };
