import { begin } from './begin';
import { note } from './note';
import { refuse } from './refuse';
import { request } from './request';
import type { Conductor } from './state';
import type { Frame } from './types';

const next = (conductor: Conductor, frame: Frame) => {
  const { pending, planners, state, waiting } = conductor;
  const target = state.targets.shift();

  if (target === undefined || !state.world.cases[target]) {
    return;
  }

  const token = ++conductor.count;

  pending.next = token;
  planners.arm.plan(request(conductor, target, frame), (plan) => {
    if (pending.next !== token) {
      return;
    }

    pending.next = null;

    if (
      'refused' in plan &&
      plan.refused.reason === 'room' &&
      conductor.stalled < state.targets.length
    ) {
      // Others queued may make room, the belt taking cases off the buffer: this one waits its turn again.
      conductor.stalled += 1;
      state.targets.push(target);

      if (!waiting.has(target)) {
        waiting.add(target);
        note(conductor, 'waiting', { id: target }, 'info');
      }

      return;
    }

    if ('refused' in plan) {
      // Not progress: the rest still waiting are refused in turn.
      waiting.delete(target);
      refuse(conductor, target, plan.refused);

      return;
    }

    conductor.stalled = 0;
    waiting.delete(target);
    plan.moves.forEach(({ id, to }) => {
      return note(
        conductor,
        to === 'belt' ? 'moving_belt' : 'moving_buffer',
        { id },
        to === 'belt' ? 'confirm' : 'warning'
      );
    });
    begin(conductor, target, plan.moves);
  });
};

export { next };
