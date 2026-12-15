import type { Waypoint } from 'arm/trial/home/workspace/context/motion';
import type { Case } from 'arm/trial/home/workspace/context/spec';
import { place, remove } from 'arm/trial/home/workspace/context/world';

import { carry } from './carry';
import { ending } from './ending';
import type { Move, Progress, Refusal } from './types';

const settle = (
  target: string,
  progress: Progress,
  own: Case,
  to: Move['to'],
  later: string[],
  reach: Waypoint[]
): Refusal | null => {
  const { cell, from, facing } = progress;
  const found = carry(cell, own, from, facing, to, later, target);

  if ('refused' in found) {
    return found.refused;
  }

  const { spot, waypoints } = found;
  const last = waypoints[waypoints.length - 1];

  progress.moves.push({
    id: own.id,
    to,
    from: own.at,
    at: spot.at,
    turned: spot.turned,
    waypoints: [...reach, ...ending(waypoints, 'place')],
  });
  progress.cell =
    to === 'belt'
      ? remove(cell, own.id)
      : place(
          { ...cell, cases: { ...cell.cases, [own.id]: own } },
          own.id,
          spot.at,
          spot.turned
        );
  progress.from = last.target;
  progress.facing = last.facing;
  progress.inContact = true;

  return null;
};

export { settle };
