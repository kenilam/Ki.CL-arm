import {
  type Carried,
  collides,
  grazes,
} from 'arm/trial/home/workspace/context/body';
import { type Point, solve } from 'arm/trial/home/workspace/context/kinematics';

import { reaches } from './reaches';
import { turning } from './turning';
import type { Surroundings } from './types';

/**
 * Whether the arm can follow `points`, turning its heading from `facing[0]`
 * to `facing[1]` on the way, clear of what's around.
 *
 * In `contact`, going straight into or out of a stack, the gripper and its
 * case pass through their own column, which is clear by the time the move
 * is planned; only obstacles count for them, and the links reaching over
 * the stack keep off the cases. Otherwise everything keeps clear of
 * everything.
 */
const follows = (
  points: Point[],
  facing: [number, number],
  carried: Carried | undefined,
  { cases, obstacles }: Surroundings,
  contact: boolean
) => {
  return points.every((point, index) => {
    const share = points.length > 1 ? index / (points.length - 1) : 1;
    const heading = turning(facing, share);
    const joints = solve(point, carried ? 1 : 0, heading);

    if (!reaches(point, heading)) {
      return false;
    }

    return contact
      ? !collides(joints, carried, obstacles) && !grazes(joints, cases).length
      : !collides(joints, carried, [...obstacles, ...cases]);
  });
};

export { follows };
