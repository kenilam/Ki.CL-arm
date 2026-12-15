import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';

import { settle } from './settle';
import type { Move, Plan, Progress } from './types';
import { unstack } from './unstack';

/**
 * The whole job for a click on `target`, played forward on a copy of the
 * cell: each case in the way to the buffer, then `target` to the belt. It
 * starts from the pad at `pad`, facing `facing`, in contact with a case if
 * `touching`. `holding` is a case already on the pad, set down first.
 * `reserved` are cases already queued, which a buffer place mustn't bury if
 * it can help it. One of them in the way goes straight to the belt, since
 * it's going there anyway, and takes no room on the buffer.
 *
 * A plan is only returned when every move in it works, so the arm never
 * picks up a case it has nowhere to put. Otherwise it says which case
 * couldn't be moved, why, and what was in the way.
 */
const plan = (
  state: World,
  target: string,
  pad: Point,
  {
    facing: start = 0,
    holding,
    reserved = [],
    touching = false,
  }: {
    facing?: number;
    holding?: Case;
    reserved?: string[];
    touching?: boolean;
  } = {}
): Plan => {
  const progress: Progress = {
    moves: [],
    cell: state,
    from: pad,
    facing: start,
    inContact: touching,
  };
  const bound = (id: string): Move['to'] => {
    return id === target || reserved.includes(id) ? 'belt' : 'buffer';
  };

  if (holding) {
    const refused = settle(
      target,
      progress,
      holding,
      bound(holding.id),
      reserved,
      []
    );

    if (refused) {
      return { refused };
    }

    if (holding.id === target) {
      return { moves: progress.moves, world: progress.cell };
    }
  }

  const refused = unstack(target, progress, bound, reserved);

  if (refused) {
    return { refused };
  }

  return { moves: progress.moves, world: progress.cell };
};

export { plan };
