import type { Point } from 'arm/protocol';
import { type Carried, collides, grazes, hitting } from 'arm/model/body';
import { solve } from 'arm/model/kinematics';

import { turning } from './turning';
import type { Surroundings } from './types';

/**
 * The obstacles the arm meets following `points` as `follows` does, added to
 * `seed`; `null` when it can't be done whatever the obstacles, out of reach
 * or into a case. It stops looking once more than `enough` are in the way.
 */
const trace = (
  points: Point[],
  facing: [number, number],
  carried: Carried | undefined,
  { cases, obstacles }: Surroundings,
  contact: boolean,
  seed: Set<string>,
  enough: number
) => {
  const found = new Set(seed);

  for (const [index, point] of points.entries()) {
    const share = points.length > 1 ? index / (points.length - 1) : 1;
    const heading = turning(facing, share);
    const joints = solve(point, carried ? 1 : 0, heading);

    if (
      !joints ||
      (contact
        ? grazes(joints, cases).length
        : collides(joints, carried, cases))
    ) {
      return null;
    }

    hitting(joints, carried, obstacles).forEach(({ id }) => {
      return found.add(id);
    });

    if (found.size > enough) {
      return found;
    }
  }

  return found;
};

export { trace };
