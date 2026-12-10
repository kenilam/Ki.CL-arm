import type { Point } from 'arm/protocol';
import { solve } from 'arm/model/kinematics';
import * as physics from 'arm/physics';

import { meeting } from './meeting';
import { turning } from './turning';
import type { Carried, Surroundings } from './types';

/**
 * Whether the arm can follow `points`, turning its heading from `facing[0]`
 * to `facing[1]` on the way, clear of what's around, as `meeting` has it.
 */
const follows = (
  points: Point[],
  facing: [number, number],
  carried: Carried | undefined,
  surroundings: Surroundings,
  contact: boolean
) => {
  physics.arrange({ world: surroundings.scratch, cases: surroundings.cases });

  return points.every((point, index) => {
    const share = points.length > 1 ? index / (points.length - 1) : 1;
    const heading = turning(facing, share);
    const joints = solve(point, carried ? 1 : 0, heading);

    if (!joints) {
      return false;
    }

    const { blocked, obstacles } = meeting({
      joints,
      carried,
      surroundings,
      contact,
    });

    return !blocked && !obstacles.length;
  });
};

export { follows };
