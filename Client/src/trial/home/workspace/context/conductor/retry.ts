import { note } from './note';
import { request } from './request';
import type { Conductor } from './state';
import type { Frame } from './types';
import { unpark } from './unpark';

const retry = (conductor: Conductor, frame: Frame) => {
  const { planners, state } = conductor;

  return [...state.parked.keys()].forEach((target) => {
    if (!state.world.cases[target]) {
      unpark(conductor, target);

      return;
    }

    planners.background.plan(request(conductor, target, frame), (plan) => {
      if ('moves' in plan && state.parked.has(target)) {
        unpark(conductor, target);
        state.targets.push(target);
        note(conductor, 'retry', { id: target }, 'info');
      }
    });
  });
};

export { retry };
