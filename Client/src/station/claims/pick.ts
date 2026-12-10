import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Board } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { drop } from './drop';
import { follow } from './follow';
import { here } from './here';
import { hold } from './hold';
import { route } from './route';
import { slotOf } from './slot-of';
import { stuck } from './stuck';
import { work } from './work';

/** Reads the board: holds the pile of every pallet on its slots until the pallet leaves (D178), and once the arm has said where it is, works every one with cases queued, so the next case goes the moment the last is down (D131), follows plans that changed, and stops working what is done. */
const pick = (station: state.Station, board: Board) => {
  const targets = board.targets();

  station.taken = new Set(
    targets
      .map((target) => {
        return slotOf(station, target);
      })
      .filter((side): side is Side => {
        return side !== undefined;
      })
  );

  [...station.claims.keys()]
    .filter((id) => {
      return !targets.some((target) => {
        return target.id === id;
      });
    })
    .forEach((id) => {
      drop(station, id);
    });

  for (const target of targets) {
    const side = slotOf(station, target);

    if (side === undefined) {
      continue;
    }

    // Its belt runs over the slot, so the pallet can't stand there in the arm's world and the arm can't work it: a floor can be sent with one (D160).
    if (
      station.layout.belts.some((belt) => {
        return layout.under(belt, side);
      })
    ) {
      if (!station.leaving && target.queue.length) {
        stuck(station, 'under_belt', target.id);
      }

      continue;
    }

    const held = station.claims.get(target.id);

    // A slot the cell's own buffer or pallet stands on holds nothing else.
    if (!held && !layout.free(station.layout, side)) {
      continue;
    }

    const claim = held ?? hold(station, target, side);

    claim.to = target.to;

    if (claim.working) {
      follow(station, target, claim, board);

      continue;
    }

    if (
      !station.telemetry ||
      station.leaving ||
      target.leaving ||
      !target.queue.length
    ) {
      continue;
    }

    // No belt that way: the pallet is left for an arm that has one.
    if (!here(station, target) && !route(station, target.to)) {
      stuck(station, 'unrouted', target.id);

      continue;
    }

    // Bound here with nowhere to start a pallet of its own: it waits till a slot frees, as one does when a belt taken off goes.
    if (
      here(station, target) &&
      !station.outbound.length &&
      state.spare(station) === undefined
    ) {
      continue;
    }

    if (board.claim(target.id, station.id)) {
      work(station, target, claim);
    }
  }
};

export { pick };
