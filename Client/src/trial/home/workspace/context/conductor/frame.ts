import { ROOM, SETTLE } from './constants';
import { hold } from './hold';
import { next } from './next';
import { recheck } from './recheck';
import { rethink } from './rethink';
import { retry } from './retry';
import { ride } from './ride';
import type { Conductor } from './state';
import type { Command, Frame } from './types';
import { walk } from './walk';

const frame = (conductor: Conductor, input: Frame): Command => {
  const { pending, state } = conductor;

  ride(conductor, input);

  if (conductor.unsettled && input.now - input.moved >= SETTLE) {
    conductor.unsettled = false;
    retry(conductor, input);
  }

  recheck(conductor, input);

  if (conductor.asked) {
    conductor.asked = false;

    if (pending.replan === null) {
      rethink(conductor, input);
    }
  }

  if (conductor.halted || pending.replan !== null || pending.next !== null) {
    return hold(conductor, input);
  }

  if (!state.job) {
    next(conductor, input);

    return hold(conductor, input);
  }

  const current = state.job;

  if (pending.rest && current.move > pending.rest.move) {
    return hold(conductor, input);
  }

  const move = current.moves[current.move];
  const waypoint = move?.waypoints[current.step];

  if (!move || !waypoint) {
    state.job = null;

    return hold(conductor, input);
  }

  if (
    waypoint.action === 'place' &&
    move.to === 'belt' &&
    [...state.riders.values()].some(({ z }) => {
      return Math.abs(z - move.at.z) < ROOM;
    })
  ) {
    return hold(conductor, input);
  }

  return walk(conductor, input, current, move, waypoint);
};

export { frame };
