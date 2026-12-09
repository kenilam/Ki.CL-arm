import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Board } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { attach } from './attach';
import { follow } from './follow';
import { here } from './here';
import { route } from './route';
import { slotOf } from './slot-of';
import { stuck } from './stuck';

/** Reads the board: picks up every pallet on its slots with cases queued, so the next case goes the moment the last is down (D131), follows plans that changed, puts back what is done. */
const pick = (station: state.Station, board: Board) => {
  station.taken = new Set(
    board
      .targets()
      .map((target) => {
        return slotOf(station, target);
      })
      .filter((side): side is Side => {
        return side !== undefined;
      })
  );

  for (const target of board.targets()) {
    const claim = station.claims.get(target.id);

    if (claim) {
      follow(station, target, claim, board);

      continue;
    }

    if (station.leaving || target.claimed || !target.queue.length) {
      continue;
    }

    const side = slotOf(station, target);

    if (side === undefined) {
      continue;
    }

    // Its belt runs over the slot, so the arm can't work the pallet there: a floor can be sent with one (D160).
    if (
      station.layout.belts.some((belt) => {
        return layout.under(belt, side);
      })
    ) {
      stuck(station, 'under_belt', target.id);

      continue;
    }

    if (!layout.free(station.layout, side)) {
      continue;
    }

    // No belt that way: the pallet is left for an arm that has one.
    if (!here(station, target) && !route(station, target.to)) {
      stuck(station, 'unrouted', target.id);

      continue;
    }

    // Bound here with nowhere to start a pallet of its own: it waits on the board till a slot frees, as one does when a belt taken off goes.
    if (
      here(station, target) &&
      !station.outbound.length &&
      state.spare(station) === undefined
    ) {
      continue;
    }

    const got = board.claim(target.id, station.id);

    if (got) {
      attach(station, got, side);
    }
  }
};

export { pick };
