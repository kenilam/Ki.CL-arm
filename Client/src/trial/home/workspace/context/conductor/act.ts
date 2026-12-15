import type { Waypoint } from 'arm/trial/home/workspace/context/motion';
import type { Move } from 'arm/trial/home/workspace/context/planner';
import { place, remove } from 'arm/trial/home/workspace/context/world';

import { note } from './note';
import { refresh } from './refresh';
import { retry } from './retry';
import type { Conductor } from './state';
import type { Frame } from './types';
import { where } from './where';

const act = (
  conductor: Conductor,
  waypoint: Waypoint,
  move: Move,
  frame: Frame
) => {
  const { resting, state } = conductor;

  // On a case now, so anything planned from here rises straight out.
  conductor.touching = true;

  if (waypoint.action === 'pick') {
    const own = state.world.cases[move.id];

    if (own) {
      // Its turn as it rests, less the pad's: it turns with the pad from here.
      state.holding = { own, yaw: resting(own) - frame.facing };
      state.world = remove(state.world, move.id);
      refresh(conductor);
      note(
        conductor,
        `picked_${where(move.from)}`,
        { id: move.id },
        move.to === 'belt' ? 'confirm' : 'warning'
      );
    }
  }

  if (waypoint.action === 'place' && state.holding) {
    const held = state.holding;

    if (move.to === 'belt') {
      state.riders.set(move.id, {
        yaw: held.yaw + frame.facing,
        z: move.at.z,
      });
    } else {
      state.world = place(
        {
          ...state.world,
          cases: { ...state.world.cases, [move.id]: held.own },
        },
        move.id,
        move.at,
        move.turned
      );
    }

    state.holding = null;
    refresh(conductor);
    note(
      conductor,
      `set_down_${where(move.at)}`,
      { id: move.id },
      move.to === 'belt' ? 'confirm' : 'warning'
    );

    // A case set down changes the cell: a case refused for want of room or a way may have one now.
    retry(conductor, frame);
  }
};

export { act };
