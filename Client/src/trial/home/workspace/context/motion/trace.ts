import {
  type Carried,
  collides,
  grazes,
  hitting,
} from 'arm/trial/home/workspace/context/body';
import { type Point, solve } from 'arm/trial/home/workspace/context/kinematics';

import { reaches } from './reaches';
import { turning } from './turning';
import type { Surroundings } from './types';

/**
 * The obstacles the arm meets following `points` as `follows` does, added to
 * `seed`; `null` when it can't be done whatever the obstacles, out of reach
 * or into a case. It stops looking once two are in the way: a move blocked
 * by two can't be blamed on either alone.
 */
const trace = (
  points: Point[],
  facing: [number, number],
  carried: Carried | undefined,
  { cases, obstacles }: Surroundings,
  contact: boolean,
  seed: Set<string>
) => {
  const found = new Set(seed);

  for (const [index, point] of points.entries()) {
    const share = points.length > 1 ? index / (points.length - 1) : 1;
    const heading = turning(facing, share);
    const joints = solve(point, carried ? 1 : 0, heading);

    if (
      !reaches(point, heading) ||
      (contact
        ? grazes(joints, cases).length
        : collides(joints, carried, cases))
    ) {
      return null;
    }

    hitting(joints, carried, obstacles).forEach(({ id }) => {
      return found.add(id);
    });

    if (found.size > 1) {
      return found;
    }
  }

  return found;
};

export { trace };
