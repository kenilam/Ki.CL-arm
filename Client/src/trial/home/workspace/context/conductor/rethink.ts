import { over } from 'arm/trial/home/workspace/context/world';

import { after } from './after';
import { replan } from './replan';
import type { Conductor } from './state';
import type { Frame } from './types';

/**
 * A case was asked for while the arm works: the moves after the one under
 * way are planned again from where it ends, so no case is set down on the
 * one asked for. The move under way carries on meanwhile, unless it's the
 * one that would bury it; then the arm holds and plans it all again.
 */
const rethink = (conductor: Conductor, frame: Frame) => {
  const { pending, planners, state } = conductor;
  const current = state.job;
  const move = current?.moves[current.move];

  if (!current || !move || move.id === current.target) {
    return;
  }

  const own = state.holding?.own ?? state.world.cases[move.id];

  if (!own) {
    return;
  }

  const then = after(state.world, move, own);

  if (
    move.to === 'buffer' &&
    state.targets.some((id) => {
      return over(then, id).some((above) => {
        return above.id === move.id;
      });
    })
  ) {
    replan(conductor, frame);

    return;
  }

  const end = move.waypoints[move.waypoints.length - 1];
  const token = ++conductor.count;

  pending.rest = { token, move: current.move };
  planners.arm.plan(
    {
      world: { ...then, obstacles: state.obstacles },
      target: current.target,
      pad: end.target,
      facing: end.facing,
      reserved: state.targets.filter((id) => {
        return id !== current.target;
      }),
      touching: true,
    },
    (plan) => {
      if (pending.rest?.token !== token) {
        return;
      }

      pending.rest = null;

      // Refused from there: the plan under way is still clear, so it carries on.
      if ('moves' in plan && state.job === current) {
        state.job = {
          ...current,
          moves: [...current.moves.slice(0, current.move + 1), ...plan.moves],
        };
      }
    }
  );
};

export { rethink };
