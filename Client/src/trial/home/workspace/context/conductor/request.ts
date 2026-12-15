import type { Conductor } from './state';
import type { Frame, Request } from './types';

/**
 * A plan request for `target` from where the arm is. Coming down onto a
 * case or lifting off one, the pad is in that stack's column, next to its
 * neighbours, so a plan from there rises out as it would from the case.
 */
const request = (
  conductor: Conductor,
  target: string,
  frame: Frame
): Request => {
  const { state } = conductor;
  const current = state.job;
  const ease = current?.moves[current.move]?.waypoints[current.step]?.ease;

  return {
    world: { ...state.world, obstacles: state.obstacles },
    target,
    pad: frame.pad,
    facing: frame.facing,
    holding: state.holding?.own,
    reserved: state.targets.filter((id) => {
      return id !== target;
    }),
    touching: conductor.touching || ease === 'arrive' || ease === 'leave',
  };
};

export { request };
