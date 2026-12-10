import type { Layout } from 'arm/grid/layout';
import { place, remove } from 'arm/station/world';
import {
  BUFFER,
  type Case,
  type Refusal,
  type Waypoint,
} from 'arm/station/spec';

import { carry } from './carry';
import { ending } from './ending';
import { toward } from './toward';
import type { Bound, Progress } from './types';

/** Takes the case on the pad to where it's bound, after `reach`, and plays the move forward; or says why it can't. */
function* settle(
  layout: Layout,
  target: string,
  progress: Progress,
  own: Case,
  to: Bound,
  later: string[],
  reach: Waypoint[]
): Generator<void, Refusal | null> {
  const { cell, from, facing } = progress;
  const found = yield* carry(
    layout,
    cell,
    own,
    from,
    facing,
    to,
    later,
    target
  );

  if ('refused' in found) {
    return found.refused;
  }

  const { spot, waypoints } = found;
  const last = waypoints[waypoints.length - 1];

  progress.moves.push({
    id: own.id,
    to: toward(to),
    from: own.at,
    at: spot.at,
    facing: spot.facing,
    waypoints: [...reach, ...ending(waypoints, 'place')],
  });
  progress.cell =
    to === BUFFER || Array.isArray(to)
      ? place(
          { ...cell, cases: { ...cell.cases, [own.id]: own } },
          own.id,
          spot.at,
          spot.facing
        )
      : remove(cell, own.id);
  progress.from = last.target;
  progress.facing = last.facing;
  progress.touching = true;

  return null;
}

export { settle };
