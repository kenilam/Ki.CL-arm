import { order } from 'arm/trial/home/workspace/context/planner';

import { note } from './note';
import { refresh } from './refresh';
import type { Conductor } from './state';
import { unpark } from './unpark';

const ask = (conductor: Conductor, id: string) => {
  const { state } = conductor;

  if (
    !state.world.cases[id] ||
    state.targets.includes(id) ||
    state.job?.target === id
  ) {
    return;
  }

  if (state.parked.has(id)) {
    unpark(conductor, id);
  }

  state.targets.push(id);
  conductor.asked = true;
  refresh(conductor);

  const inWay = order(state.world, id).length - 1;

  note(
    conductor,
    inWay > 0 ? 'queued_blocked' : 'queued',
    { count: inWay, id },
    'confirm'
  );
};

export { ask };
