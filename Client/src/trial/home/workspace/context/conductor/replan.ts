import { begin } from './begin';
import { emit } from './emit';
import { note } from './note';
import { refuse } from './refuse';
import { request } from './request';
import type { Conductor } from './state';
import type { Frame } from './types';

const replan = (conductor: Conductor, frame: Frame) => {
  const { pending, planners, state } = conductor;
  const current = state.job;

  if (!current) {
    return;
  }

  const token = ++conductor.count;

  pending.replan = token;
  pending.rest = null;
  planners.arm.plan(request(conductor, current.target, frame), (plan) => {
    if (pending.replan !== token) {
      return;
    }

    pending.replan = null;

    if ('moves' in plan) {
      begin(conductor, current.target, plan.moves);

      if (conductor.halted) {
        conductor.halted = false;
        emit(conductor, { type: 'calm' });
        note(conductor, 'resumed', undefined, 'confirm');
      }

      return;
    }

    if (state.holding) {
      // Holding a case with nowhere to take it: stop, and wait for the cell to change.
      if (!conductor.halted) {
        conductor.halted = true;
        emit(conductor, { type: 'alarm' });
        note(conductor, 'stopped', undefined, 'error');
      }

      return;
    }

    state.job = null;
    refuse(conductor, current.target, plan.refused);
  });
};

export { replan };
