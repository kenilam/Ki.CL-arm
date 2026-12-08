import * as layout from 'arm/grid/layout';
import type { Board, Target } from 'arm/hub/board';
import * as state from 'arm/station/state';

/** Puts a pallet back: what still stands on it goes with it, relative to its centre. */
const detach = (station: state.Station, target: Target, board: Board) => {
  const claim = station.claims.get(target.id);

  if (!claim) {
    return;
  }

  const [x, y, z] = layout.slot(claim.side);
  const left = Object.values(station.cases).filter((one) => {
    return Math.abs(one.at.x - x) < 0.75 && Math.abs(one.at.z - z) < 0.75;
  });

  left.forEach((one) => {
    return delete station.cases[one.id];
  });
  station.layout.pallets.splice(
    station.layout.pallets.findIndex((one) => {
      return one.id === target.id;
    }),
    1
  );
  station.claims.delete(target.id);
  station.queue = station.queue.filter((order) => {
    return order.of !== target.id;
  });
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

export { detach };
