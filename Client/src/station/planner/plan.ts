import type { Point } from 'arm/protocol';
import type { Belt, Layout, Vector } from 'arm/grid/layout';
import { BUFFER, type Case, type World } from 'arm/station/spec';

import { settle } from './settle';
import { unstack } from './unstack';
import type { Bound, Plan, Progress, Reserved } from './types';

/**
 * The whole job for `target` bound for `belt`, or for pallets here when it
 * has none, played forward on a copy of the cell: each case in the way to
 * the buffer, then `target` where it's bound.
 * It starts from the pad at `pad`, facing `facing`, in contact with a case
 * if `touching`. `holding` is a case already on the pad, set down first.
 * `reserved` are cases already queued, each with its belt, which a buffer
 * place mustn't bury if it can help it. One of them in the way goes
 * straight to its belt, since it's going there anyway.
 *
 * A plan is only returned when every move in it works, so the arm never
 * picks up a case it has nowhere to put. Otherwise it says which case
 * couldn't be moved, why, and what was in the way.
 *
 * It pauses after each way it looks for and every few steps of a set-down
 * test, so a station works it out over several ticks (D177); `finish` runs
 * it to the end at once.
 */
function* plan(
  layout: Layout,
  state: World,
  {
    target,
    belt,
    onto = [],
    aside = false,
  }: { target: string; belt: Belt | null; onto?: Vector[]; aside?: boolean },
  pad: Point,
  {
    facing: start = 0,
    holding,
    reserved = {},
    touching = false,
  }: {
    facing?: number;
    holding?: Case;
    reserved?: Reserved;
    touching?: boolean;
  } = {}
): Generator<void, Plan> {
  const progress: Progress = {
    moves: [],
    cell: state,
    from: pad,
    facing: start,
    touching,
  };
  const bound = (id: string): Bound => {
    if (id !== target) {
      return reserved[id] ?? BUFFER;
    }

    return aside ? BUFFER : (belt ?? onto);
  };

  // A case already on the pad goes first: its belt if it's asked for.
  if (holding) {
    const refused = yield* settle(
      layout,
      target,
      progress,
      holding,
      bound(holding.id),
      Object.keys(reserved),
      []
    );

    if (refused) {
      return { refused };
    }

    if (holding.id === target) {
      return { moves: progress.moves, world: progress.cell };
    }
  }

  const refused = yield* unstack(layout, target, progress, bound, reserved);

  if (refused) {
    return { refused };
  }

  return { moves: progress.moves, world: progress.cell };
}

export { plan };
