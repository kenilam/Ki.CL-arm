import type { Board } from 'arm/hub/board';
import * as belts from 'arm/station/belts';
import * as claims from 'arm/station/claims';
import { AGAIN, SETTLE } from 'arm/station/constants';
import type { Rider } from 'arm/station/events';
import * as jobs from 'arm/station/jobs';
import type { Station } from 'arm/station/state';

import { idle } from './idle';
import { recheck } from './recheck';

/**
 * One step of `dt` seconds. `riders` is what the hub says rides the belts
 * past here, distances from this arm, and `moving` which of those belts run.
 */
const tick = (
  station: Station,
  dt: number,
  board?: Board,
  riders: Rider[] = [],
  moving: string[] = []
) => {
  station.clock += dt;
  station.riders = new Map(
    riders.map((rider) => {
      return [rider.id, rider];
    })
  );
  station.moving = new Set(moving);

  // Paused, the station reads the board, holding the piles on its slots and taking what was queued, and plans nothing till play (D181).
  if (!station.playing) {
    if (board) {
      claims.pick(station, board);
    }

    return;
  }

  // Stopped for a walker, the arm only waits for its sensors to read clear (D188).
  if (station.yielding) {
    if (board) {
      claims.pick(station, board);
    }

    return;
  }

  // Backing off, the arm only waits for the planner to take its pose (D176).
  if (station.backing !== null) {
    if (board) {
      claims.pick(station, board);
    }

    jobs.backed(station);

    return;
  }

  if (
    station.unsettled &&
    !station.planning &&
    station.clock - station.moved >= SETTLE
  ) {
    station.unsettled = false;
    jobs.retry(station);
  }

  if (
    !station.planning &&
    station.clock >= station.again &&
    [...station.parked.values()].some(({ across }) => {
      return !across.length;
    })
  ) {
    station.again = station.clock + AGAIN;
    jobs.retry(station);
  }

  if (station.resend && station.clock >= station.resendAt) {
    station.resend = false;
    jobs.replan(station);
  }

  jobs.freed(station);

  if (station.dirty) {
    recheck(station);
  }

  if (board) {
    claims.pick(station, board);
  }

  jobs.next(station);

  // A plan waits while a case moves on its own, and is worked out from where it comes to rest (D176).
  if (!station.stirring) {
    jobs.advance(station);
  }

  belts.stage(station);
  jobs.gates(station);
  idle(station);
};

export { tick };
