import { clears } from 'arm/trial/home/workspace/context/planner';

import { replan } from './replan';
import type { Conductor } from './state';
import type { Frame } from './types';

const recheck = (conductor: Conductor, input: Frame) => {
  const { state } = conductor;

  if (!conductor.changed) {
    return;
  }

  conductor.changed = false;

  const current = state.job;
  const blocked =
    conductor.halted ||
    (!!current &&
      !clears(
        current.moves,
        current,
        input.pad,
        state.holding?.own,
        state.world.cases,
        state.obstacles
      ));

  if (blocked) {
    replan(conductor, input);
  }
};

export { recheck };
